import React, { useEffect, useState } from 'react';
import { 
  Users, 
  UserSquare2, 
  BookOpen, 
  Wallet, 
  TrendingUp,
  ArrowUpRight,
  ArrowDownRight
} from 'lucide-react';
import { collection, getDocs, query, limit, onSnapshot } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  LineChart,
  Line
} from 'recharts';

const data = [
  { name: 'Jan', students: 400, fees: 2400 },
  { name: 'Feb', students: 420, fees: 2100 },
  { name: 'Mar', students: 450, fees: 2900 },
  { name: 'Apr', students: 480, fees: 3200 },
  { name: 'May', students: 500, fees: 3800 },
  { name: 'Jun', students: 520, fees: 4100 },
];

export default function AdminDashboard() {
  const [users, setUsers] = useState<any[]>([]);
  const [stats, setStats] = useState({
    students: 0,
    teachers: 0,
    classes: 0,
    revenue: 0
  });

  useEffect(() => {
    const fetchData = async () => {
      // Fetch Stats
      const studentsSnap = await getDocs(collection(db, 'students'));
      const teachersSnap = await getDocs(collection(db, 'teachers'));
      const classesSnap = await getDocs(collection(db, 'classes'));
      const feesSnap = await getDocs(collection(db, 'fees'));

      let totalRevenue = 0;
      feesSnap.forEach(doc => {
        if (doc.data().status === 'paid') {
          totalRevenue += doc.data().amount;
        }
      });

      setStats({
        students: studentsSnap.size,
        teachers: teachersSnap.size,
        classes: classesSnap.size,
        revenue: totalRevenue
      });
    };

    fetchData();

    // Real-time Users for Directory
    const unsubscribe = onSnapshot(collection(db, 'users'), (snap) => {
      setUsers(snap.docs.map(doc => ({ uid: doc.id, ...doc.data() })));
    }, (error) => {
      console.error("User Directory Error:", error);
    });

    return () => unsubscribe();
  }, []);

  const statCards = [
    { title: 'Total Students', value: stats.students, icon: Users, color: 'bg-blue-500', trend: '+12%', positive: true },
    { title: 'Total Teachers', value: stats.teachers, icon: UserSquare2, color: 'bg-purple-500', trend: '+2%', positive: true },
    { title: 'Total Classes', value: stats.classes, icon: BookOpen, color: 'bg-green-500', trend: '0%', positive: true },
    { title: 'Total Revenue', value: `$${stats.revenue.toLocaleString()}`, icon: Wallet, color: 'bg-orange-500', trend: '+8%', positive: true },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Admin Overview</h1>
        <p className="text-gray-500">Welcome back! Here's what's happening today.</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((card, index) => (
          <div key={index} className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between mb-4">
              <div className={cn("p-3 rounded-xl text-white", card.color)}>
                <card.icon className="w-6 h-6" />
              </div>
              <div className={cn(
                "flex items-center gap-1 text-sm font-medium",
                card.positive ? "text-green-600" : "text-red-600"
              )}>
                {card.trend}
                {card.positive ? <ArrowUpRight className="w-4 h-4" /> : <ArrowDownRight className="w-4 h-4" />}
              </div>
            </div>
            <p className="text-sm text-gray-500 font-medium">{card.title}</p>
            <h3 className="text-2xl font-bold text-gray-900 mt-1">{card.value}</h3>
          </div>
        ))}
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* ... (BarChart code) ... */}
      </div>

      {/* User Directory */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-gray-100 flex items-center justify-between">
          <h3 className="text-lg font-bold text-gray-900">User Directory</h3>
          <span className="text-xs font-medium text-gray-400 uppercase tracking-wider">All Registered Accounts</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-100">
                <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">User</th>
                <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Email</th>
                <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Role</th>
                <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {users.map((user: any) => (
                <tr key={user.uid} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 text-xs font-bold">
                        {user.displayName?.charAt(0) || 'U'}
                      </div>
                      <span className="text-sm font-medium text-gray-900">{user.displayName || 'Unnamed User'}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-600">{user.email}</td>
                  <td className="px-6 py-4">
                    <span className={cn(
                      "px-2.5 py-1 rounded-full text-xs font-medium capitalize",
                      user.role === 'admin' ? "bg-red-100 text-red-700" : 
                      user.role === 'teacher' ? "bg-purple-100 text-purple-700" : 
                      "bg-blue-100 text-blue-700"
                    )}>
                      {user.role}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span className="flex items-center gap-1.5 text-xs font-medium text-green-600">
                      <span className="w-1.5 h-1.5 rounded-full bg-green-500"></span>
                      Active
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function cn(...inputs: any[]) {
  return inputs.filter(Boolean).join(' ');
}
