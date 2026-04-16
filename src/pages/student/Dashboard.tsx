import React, { useEffect, useState } from 'react';
import { 
  CalendarCheck, 
  GraduationCap, 
  Wallet, 
  Clock,
  CheckCircle2,
  XCircle,
  AlertCircle
} from 'lucide-react';
import { collection, getDocs, query, where, limit, orderBy } from 'firebase/firestore';
import { db, auth } from '../../lib/firebase';
import { AttendanceRecord, Result, FeeRecord } from '../../types';
import { cn } from '../../lib/utils';

export default function StudentDashboard() {
  const [attendanceStats, setAttendanceStats] = useState({ present: 0, total: 0 });
  const [recentResults, setRecentResults] = useState<Result[]>([]);
  const [pendingFees, setPendingFees] = useState<FeeRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      if (!auth.currentUser) return;
      const uid = auth.currentUser.uid;

      try {
        // Fetch Attendance
        const attendanceSnap = await getDocs(collection(db, 'attendance'));
        let presentCount = 0;
        let totalCount = 0;
        
        attendanceSnap.forEach(doc => {
          const data = doc.data() as AttendanceRecord;
          if (data.records[uid]) {
            totalCount++;
            if (data.records[uid] === 'present') presentCount++;
          }
        });
        setAttendanceStats({ present: presentCount, total: totalCount });

        // Fetch Recent Results
        const resultsQuery = query(
          collection(db, 'results'),
          where('studentId', '==', uid),
          orderBy('date', 'desc'),
          limit(5)
        );
        const resultsSnap = await getDocs(resultsQuery);
        setRecentResults(resultsSnap.docs.map(doc => ({ id: doc.id, ...doc.data() } as any)));

        // Fetch Pending Fees
        const feesQuery = query(
          collection(db, 'fees'),
          where('studentId', '==', uid),
          where('status', '==', 'pending')
        );
        const feesSnap = await getDocs(feesQuery);
        setPendingFees(feesSnap.docs.map(doc => ({ id: doc.id, ...doc.data() } as any)));

      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const attendancePercentage = attendanceStats.total > 0 
    ? Math.round((attendanceStats.present / attendanceStats.total) * 100) 
    : 0;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">My Dashboard</h1>
        <p className="text-gray-500">Track your academic progress and attendance.</p>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 rounded-xl bg-green-50 text-green-600">
              <CalendarCheck className="w-6 h-6" />
            </div>
            <span className="text-2xl font-bold text-gray-900">{attendancePercentage}%</span>
          </div>
          <p className="text-sm text-gray-500 font-medium">Attendance Rate</p>
          <div className="mt-4 h-2 bg-gray-100 rounded-full overflow-hidden">
            <div 
              className="h-full bg-green-500 rounded-full transition-all duration-500" 
              style={{ width: `${attendancePercentage}%` }}
            />
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 rounded-xl bg-blue-50 text-blue-600">
              <GraduationCap className="w-6 h-6" />
            </div>
            <span className="text-2xl font-bold text-gray-900">
              {recentResults.length > 0 ? recentResults[0].grade : 'N/A'}
            </span>
          </div>
          <p className="text-sm text-gray-500 font-medium">Latest Grade</p>
          <p className="text-xs text-gray-400 mt-1">
            {recentResults.length > 0 ? recentResults[0].subjectId : 'No results yet'}
          </p>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 rounded-xl bg-orange-50 text-orange-600">
              <Wallet className="w-6 h-6" />
            </div>
            <span className="text-2xl font-bold text-gray-900">
              ${pendingFees.reduce((acc, curr) => acc + curr.amount, 0)}
            </span>
          </div>
          <p className="text-sm text-gray-500 font-medium">Pending Fees</p>
          <p className="text-xs text-gray-400 mt-1">
            {pendingFees.length} outstanding payments
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Recent Results */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="p-6 border-b border-gray-100 flex items-center justify-between">
            <h3 className="text-lg font-bold text-gray-900">Recent Results</h3>
            <button className="text-sm text-indigo-600 font-medium hover:underline">View All</button>
          </div>
          <div className="divide-y divide-gray-100">
            {recentResults.length === 0 ? (
              <div className="p-12 text-center text-gray-500">No results found.</div>
            ) : (
              recentResults.map((result) => (
                <div key={result.id} className="p-4 flex items-center justify-between hover:bg-gray-50 transition-colors">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-indigo-50 rounded-lg flex items-center justify-center text-indigo-600 font-bold">
                      {result.grade}
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-gray-900">{result.subjectId}</p>
                      <p className="text-xs text-gray-500">{result.examName}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold text-gray-900">{result.marks}/{result.totalMarks}</p>
                    <p className="text-xs text-gray-400">{result.date}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Recent Attendance */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="p-6 border-b border-gray-100 flex items-center justify-between">
            <h3 className="text-lg font-bold text-gray-900">Recent Attendance</h3>
            <button className="text-sm text-indigo-600 font-medium hover:underline">Full Report</button>
          </div>
          <div className="p-6 space-y-4">
            <div className="flex items-center justify-between text-sm text-gray-500 mb-2">
              <span>Last 7 School Days</span>
              <span>Status</span>
            </div>
            {/* Mocking recent attendance visualization */}
            {[...Array(7)].map((_, i) => (
              <div key={i} className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-gray-50 rounded-lg flex items-center justify-center">
                    <Clock className="w-4 h-4 text-gray-400" />
                  </div>
                  <span className="text-sm text-gray-700">April {15 - i}, 2024</span>
                </div>
                {i === 2 ? (
                  <span className="flex items-center gap-1.5 text-xs font-medium text-red-600 bg-red-50 px-2 py-1 rounded-full">
                    <XCircle className="w-3.5 h-3.5" />
                    Absent
                  </span>
                ) : (
                  <span className="flex items-center gap-1.5 text-xs font-medium text-green-600 bg-green-50 px-2 py-1 rounded-full">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Present
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
