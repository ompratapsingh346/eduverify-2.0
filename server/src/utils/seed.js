'use strict';

const mongoose = require('mongoose');
const bcrypt   = require('bcrypt');
const models   = require('../models');
const {
  User, StudentProfile, FacultyProfile, Department, Course, Class, Subject,
  Room, Enrollment, FacultyAssignment, Timetable
} = models;
const env = require('../config/env');

async function seed() {
  try {
    console.log('[SEED] Connecting to MongoDB...');
    await mongoose.connect(env.MONGODB_URI);

    console.log('[SEED] Clearing existing data...');
    await Promise.all([
      User.deleteMany({}),
      StudentProfile.deleteMany({}),
      FacultyProfile.deleteMany({}),
      Department.deleteMany({}),
      Course.deleteMany({}),
      Class.deleteMany({}),
      Subject.deleteMany({}),
      Room.deleteMany({}),
      Enrollment.deleteMany({}),
      FacultyAssignment.deleteMany({}),
      Timetable.deleteMany({}),
    ]);

    const defaultPasswordHash = await bcrypt.hash('password123', 10);

    // 1. Create Super Admin
    console.log('[SEED] Creating Super Admin...');
    const adminUser = await User.create({
      name: 'System Administrator',
      email: 'admin@eduverify.local',
      passwordHash: defaultPasswordHash,
      role: 'ADMIN',
      phone: '+91 98765 43210',
      isActive: true,
    });

    // 2. Create Departments & Courses
    console.log('[SEED] Creating Departments & Courses...');
    const cseDept = await Department.create({
      name: 'Computer Science & Engineering',
      code: 'CSE',
      description: 'Department of Computer Science and Software Engineering',
      status: 'ACTIVE',
    });

    const btechCourse = await Course.create({
      name: 'B.Tech Computer Science & Engineering',
      code: 'BTECH-CSE',
      departmentId: cseDept._id,
      durationYears: 4,
      totalSemesters: 8,
      status: 'ACTIVE',
    });

    // 3. Create Faculty Users & Profiles
    console.log('[SEED] Creating Faculty...');
    const fac1 = await User.create({
      name: 'Prof. Rajesh Sharma',
      email: 'prof.sharma@eduverify.com',
      passwordHash: defaultPasswordHash,
      role: 'FACULTY',
      phone: '+91 98765 11111',
      isActive: true,
    });
    await FacultyProfile.create({
      userId: fac1._id,
      employeeId: 'FAC-CSE-001',
      departmentId: cseDept._id,
      designation: 'Professor',
      officeRoom: 'Room 304',
      qualification: 'Ph.D in Computer Science',
    });

    const fac2 = await User.create({
      name: 'Dr. Ananya Desai',
      email: 'prof.desai@eduverify.com',
      passwordHash: defaultPasswordHash,
      role: 'FACULTY',
      phone: '+91 98765 22222',
      isActive: true,
    });
    await FacultyProfile.create({
      userId: fac2._id,
      employeeId: 'FAC-CSE-002',
      departmentId: cseDept._id,
      designation: 'Associate Professor',
      officeRoom: 'Room 305',
      qualification: 'Ph.D in Software Systems',
    });

    const facLocal = await User.create({
      name: 'Local Faculty',
      email: 'faculty@eduverify.local',
      passwordHash: defaultPasswordHash,
      role: 'FACULTY',
      phone: '+91 98765 33334',
      isActive: true,
    });
    await FacultyProfile.create({
      userId: facLocal._id,
      employeeId: 'FAC-LOCAL',
      departmentId: cseDept._id,
      designation: 'Senior Lecturer',
      officeRoom: 'Room 101',
      qualification: 'M.Tech',
    });

    // Update HOD
    cseDept.hodUserId = fac1._id;
    await cseDept.save();

    // 4. Create Students Users & Profiles
    console.log('[SEED] Creating Students...');
    const studentData = [
      { name: 'Local Student',   email: 'student@eduverify.local',       roll: '00', enroll: '220CSE1000', faceEnrolled: true },
      { name: 'Om Pratap Singh', email: 'om.pratap@university.edu.in', roll: '07', enroll: '220CSE1001', faceEnrolled: true },
      { name: 'Priya Sharma',    email: 'priya.sharma@university.edu.in', roll: '08', enroll: '220CSE1002', faceEnrolled: true },
      { name: 'Rahul Verma',    email: 'rahul.verma@university.edu.in', roll: '09', enroll: '220CSE1003', faceEnrolled: true },
      { name: 'Ananya Gupta',   email: 'ananya.gupta@university.edu.in', roll: '10', enroll: '220CSE1004', faceEnrolled: false },
      { name: 'Vikas Kumar',    email: 'vikas.kumar@university.edu.in', roll: '11', enroll: '220CSE1005', faceEnrolled: false },
    ];

    const studentUsers = [];
    for (const s of studentData) {
      const u = await User.create({
        name: s.name,
        email: s.email,
        passwordHash: defaultPasswordHash,
        role: 'STUDENT',
        phone: '+91 98765 000' + s.roll,
        isActive: true,
      });
      await StudentProfile.create({
        userId: u._id,
        enrollmentNumber: s.enroll,
        rollNumber: s.roll,
        departmentId: cseDept._id,
        courseId: btechCourse._id,
        semester: 7,
        section: 'A',
        faceEnrolled: s.faceEnrolled,
        faceEmbedding: s.faceEnrolled ? [0.1, 0.2] : null,
      });
      studentUsers.push(u);
    }

    // 5. Create Class
    console.log('[SEED] Creating Class...');
    const class7A = await Class.create({
      name: 'CSE Semester 7 - Section A',
      courseId: btechCourse._id,
      semester: 7,
      section: 'A',
      academicYear: '2026-27',
      classTutorId: fac1._id,
      status: 'ACTIVE',
    });

    // 6. Enroll Students in Class
    console.log('[SEED] Enrolling Students...');
    for (const stu of studentUsers) {
      await Enrollment.create({
        studentId: stu._id,
        classId: class7A._id,
        academicYear: '2026-27',
        status: 'ACTIVE',
      });
    }

    // 7. Create Subjects
    console.log('[SEED] Creating Subjects...');
    const dbmsSubject = await Subject.create({
      name: 'Database Management Systems',
      code: 'CS-701',
      departmentId: cseDept._id,
      courseId: btechCourse._id,
      semester: 7,
      credits: 4,
      type: 'Theory',
      status: 'ACTIVE',
    });

    const javaSubject = await Subject.create({
      name: 'Java & Web Technologies',
      code: 'CS-702',
      departmentId: cseDept._id,
      courseId: btechCourse._id,
      semester: 7,
      credits: 4,
      type: 'Theory+Practical',
      status: 'ACTIVE',
    });

    // 8. Create Rooms with GPS coordinates
    console.log('[SEED] Creating Rooms...');
    const room204 = await Room.create({
      name: 'Lecture Hall 204',
      building: 'Academic Block A',
      capacity: 60,
      type: 'Lecture Hall',
      latitude: 28.6139,
      longitude: 77.2090,
      allowedRadius: 100,
      status: 'ACTIVE',
    });

    const lab102 = await Room.create({
      name: 'Computer Lab 102',
      building: 'IT Block B',
      capacity: 40,
      type: 'Lab',
      latitude: 28.6145,
      longitude: 77.2095,
      allowedRadius: 80,
      status: 'ACTIVE',
    });

    // 9. Assign Faculty to Class & Subject
    console.log('[SEED] Creating Faculty Assignments...');
    await FacultyAssignment.create({
      facultyId: fac1._id,
      classId: class7A._id,
      subjectId: dbmsSubject._id,
      academicYear: '2026-27',
      status: 'ACTIVE',
    });

    await FacultyAssignment.create({
      facultyId: fac1._id,
      classId: class7A._id,
      subjectId: javaSubject._id,
      academicYear: '2026-27',
      status: 'ACTIVE',
    });

    // 10. Create Timetable Entries
    console.log('[SEED] Creating Timetable...');
    const days = ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY'];
    for (const day of days) {
      await Timetable.create({
        classId: class7A._id,
        subjectId: dbmsSubject._id,
        facultyId: fac1._id,
        roomId: room204._id,
        dayOfWeek: day,
        startTime: '09:00',
        endTime: '10:00',
        academicYear: '2026-27',
        status: 'ACTIVE',
      });
      await Timetable.create({
        classId: class7A._id,
        subjectId: javaSubject._id,
        facultyId: fac1._id,
        roomId: lab102._id,
        dayOfWeek: day,
        startTime: '10:00',
        endTime: '11:00',
        academicYear: '2026-27',
        status: 'ACTIVE',
      });
    }

    console.log('[SEED] Database seeded successfully!');
  } catch (err) {
    console.error('[SEED] Error seeding database:', err);
  } finally {
    await mongoose.disconnect();
  }
}

if (require.main === module) {
  seed();
}

module.exports = seed;
