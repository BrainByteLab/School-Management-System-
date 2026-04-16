import { collection, doc, setDoc, writeBatch } from 'firebase/firestore';
import { db } from './firebase';

export async function seedDemoData(uids: { admin: string, teacher: string, student: string }) {
  const batch = writeBatch(db);

  // 1. Create Demo Users
  const users = [
    { uid: uids.admin, email: 'admin@school.com', displayName: 'Admin User', role: 'admin', createdAt: new Date().toISOString() },
    { uid: uids.teacher, email: 'teacher@school.com', displayName: 'John Teacher', role: 'teacher', createdAt: new Date().toISOString() },
    { uid: uids.student, email: 'student@school.com', displayName: 'Jane Student', role: 'student', createdAt: new Date().toISOString() },
  ];

  users.forEach(user => {
    const userRef = doc(db, 'users', user.uid);
    batch.set(userRef, user);
  });

  // 2. Create Demo Classes
  const classes = [
    { id: 'class_10a', name: 'Grade 10', section: 'A', classTeacherId: uids.teacher },
    { id: 'class_10b', name: 'Grade 10', section: 'B' },
  ];

  classes.forEach(cls => {
    const classRef = doc(db, 'classes', cls.id);
    batch.set(classRef, cls);
  });

  // 3. Create Demo Student Details
  const studentDetails = {
    uid: uids.student,
    studentId: 'STD2024001',
    name: 'Jane Student',
    email: 'student@school.com',
    classId: 'class_10a',
    parentName: 'Robert Student',
    parentPhone: '+1234567890',
    address: '123 School Lane, Education City',
    enrollmentDate: '2024-01-15'
  };
  batch.set(doc(db, 'students', uids.student), studentDetails);

  // 4. Create Demo Teacher Details
  const teacherDetails = {
    uid: uids.teacher,
    teacherId: 'TCH2024001',
    name: 'John Teacher',
    email: 'teacher@school.com',
    subjects: ['Mathematics', 'Physics'],
    phone: '+1987654321',
    joiningDate: '2023-08-20'
  };
  batch.set(doc(db, 'teachers', uids.teacher), teacherDetails);

  // 5. Create Demo Fees
  const fees = [
    { studentId: uids.student, amount: 1200, type: 'Tuition Fee', status: 'paid', date: '2024-03-01', transactionId: 'TXN_001' },
    { studentId: uids.student, amount: 500, type: 'Library Fee', status: 'pending', date: '2024-04-01' },
  ];

  fees.forEach((fee, i) => {
    batch.set(doc(db, 'fees', `fee_${i}`), fee);
  });

  await batch.commit();
  console.log('Demo data seeded successfully!');
}
