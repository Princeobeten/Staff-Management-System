"use client";

import React, { createContext, useContext, useState, ReactNode } from 'react';

// Define types for our context
export type Staff = {
  id: string;
  name: string;
  email: string;
  position: string;
  department: string;
  joinDate: string;
  phone: string;
  status: 'active' | 'inactive';
};

export type AttendanceRecord = {
  id: string;
  staffId: string;
  date: string;
  checkIn: string;
  checkOut: string | null;
  status: 'present' | 'absent' | 'late' | 'half-day';
};

type StaffContextType = {
  staff: Staff[];
  attendanceRecords: AttendanceRecord[];
  addStaff: (staff: Omit<Staff, 'id'>) => void;
  removeStaff: (id: string) => void;
  toggleStaffStatus: (id: string) => void;
  markAttendance: (staffId: string, status: AttendanceRecord['status'], date?: string) => void;
  updateAttendance: (id: string, updates: Partial<AttendanceRecord>) => void;
  getStaffAttendance: (staffId: string, startDate?: string, endDate?: string) => AttendanceRecord[];
  getAllAttendance: (startDate?: string, endDate?: string) => AttendanceRecord[];
};

// Create the context with default values
const StaffContext = createContext<StaffContextType>({
  staff: [],
  attendanceRecords: [],
  addStaff: () => {},
  removeStaff: () => {},
  toggleStaffStatus: () => {},
  markAttendance: () => {},
  updateAttendance: () => {},
  getStaffAttendance: () => [],
  getAllAttendance: () => [],
});

// Mock staff data
const MOCK_STAFF: Staff[] = [
  {
    id: '1',
    name: 'John Doe',
    email: 'john.doe@acss.com',
    position: 'Senior Teacher',
    department: 'Mathematics',
    joinDate: '2022-01-15',
    phone: '555-1234',
    status: 'active',
  },
  {
    id: '2',
    name: 'Jane Smith',
    email: 'jane.smith@acss.com',
    position: 'Teacher',
    department: 'English',
    joinDate: '2022-03-10',
    phone: '555-5678',
    status: 'active',
  },
  {
    id: '3',
    name: 'Robert Johnson',
    email: 'robert.johnson@acss.com',
    position: 'Administrator',
    department: 'Administration',
    joinDate: '2021-11-05',
    phone: '555-9012',
    status: 'active',
  },
  {
    id: '4',
    name: 'Emily Davis',
    email: 'emily.davis@acss.com',
    position: 'Teacher',
    department: 'Science',
    joinDate: '2023-01-20',
    phone: '555-3456',
    status: 'active',
  },
  {
    id: '5',
    name: 'Michael Wilson',
    email: 'michael.wilson@acss.com',
    position: 'Assistant Teacher',
    department: 'Physical Education',
    joinDate: '2023-02-15',
    phone: '555-7890',
    status: 'inactive',
  },
];

// Generate mock attendance records for the past 30 days
const generateMockAttendance = (staff: Staff[]): AttendanceRecord[] => {
  const records: AttendanceRecord[] = [];
  const today = new Date();
  
  for (let i = 0; i < 30; i++) {
    const date = new Date();
    date.setDate(today.getDate() - i);
    const dateStr = date.toISOString().split('T')[0];
    
    // Skip weekends
    const dayOfWeek = date.getDay();
    if (dayOfWeek === 0 || dayOfWeek === 6) continue;
    
    staff.forEach(member => {
      if (member.status === 'inactive') return;
      
      // Randomly determine status
      const random = Math.random();
      let status: AttendanceRecord['status'] = 'present';
      
      if (random < 0.05) status = 'absent';
      else if (random < 0.15) status = 'late';
      else if (random < 0.20) status = 'half-day';
      
      const checkIn = status === 'absent' ? null : 
                     status === 'late' ? '09:30:00' : '09:00:00';
      
      const checkOut = status === 'absent' ? null :
                      status === 'half-day' ? '13:00:00' : '17:00:00';
      
      records.push({
        id: `${member.id}-${dateStr}`,
        staffId: member.id,
        date: dateStr,
        checkIn: checkIn || '',
        checkOut: checkOut,
        status,
      });
    });
  }
  
  return records;
};

// Staff provider component
export const StaffProvider = ({ children }: { children: ReactNode }) => {
  const [staff, setStaff] = useState<Staff[]>(MOCK_STAFF);
  const [attendanceRecords, setAttendanceRecords] = useState<AttendanceRecord[]>(
    generateMockAttendance(MOCK_STAFF)
  );

  // Add new staff member
  const addStaff = (newStaff: Omit<Staff, 'id'>) => {
    const id = (staff.length + 1).toString();
    setStaff([...staff, { ...newStaff, id }]);
  };

  // Remove staff member
  const removeStaff = (id: string) => {
    setStaff(staff.filter(member => member.id !== id));
    // Also remove their attendance records
    setAttendanceRecords(attendanceRecords.filter(record => record.staffId !== id));
  };

  // Toggle staff status between active and inactive
  const toggleStaffStatus = (id: string) => {
    setStaff(staff.map(member => {
      if (member.id === id) {
        const newStatus = member.status === 'active' ? 'inactive' : 'active';
        return { ...member, status: newStatus };
      }
      return member;
    }));
  };

  // Mark attendance for a staff member
  const markAttendance = (staffId: string, status: AttendanceRecord['status'], date?: string) => {
    const today = date || new Date().toISOString().split('T')[0];
    const now = new Date().toTimeString().split(' ')[0].substring(0, 8);
    
    // Check if record already exists for today
    const existingRecord = attendanceRecords.find(
      record => record.staffId === staffId && record.date === today
    );
    
    if (existingRecord) {
      // Update existing record
      updateAttendance(existingRecord.id, {
        status,
        checkOut: status !== 'absent' ? now : null,
      });
    } else {
      // Create new record
      const newRecord: AttendanceRecord = {
        id: `${staffId}-${today}`,
        staffId,
        date: today,
        checkIn: status !== 'absent' ? now : '',
        checkOut: null,
        status,
      };
      
      setAttendanceRecords([...attendanceRecords, newRecord]);
    }
  };

  // Update attendance record
  const updateAttendance = (id: string, updates: Partial<AttendanceRecord>) => {
    setAttendanceRecords(
      attendanceRecords.map(record => 
        record.id === id ? { ...record, ...updates } : record
      )
    );
  };

  // Get attendance records for a specific staff member
  const getStaffAttendance = (
    staffId: string, 
    startDate?: string, 
    endDate?: string
  ): AttendanceRecord[] => {
    return attendanceRecords.filter(record => {
      const isStaffMatch = record.staffId === staffId;
      const isDateInRange = (!startDate || record.date >= startDate) && 
                           (!endDate || record.date <= endDate);
      return isStaffMatch && isDateInRange;
    });
  };

  // Get all attendance records within a date range
  const getAllAttendance = (startDate?: string, endDate?: string): AttendanceRecord[] => {
    return attendanceRecords.filter(record => {
      return (!startDate || record.date >= startDate) && 
             (!endDate || record.date <= endDate);
    });
  };

  return (
    <StaffContext.Provider value={{
      staff,
      attendanceRecords,
      addStaff,
      removeStaff,
      toggleStaffStatus,
      markAttendance,
      updateAttendance,
      getStaffAttendance,
      getAllAttendance,
    }}>
      {children}
    </StaffContext.Provider>
  );
};

// Custom hook to use the staff context
export const useStaff = () => useContext(StaffContext);
