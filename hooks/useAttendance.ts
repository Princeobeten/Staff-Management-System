"use client"

import { useState, useMemo } from 'react';
import { useStaff, AttendanceRecord } from '@/context/StaffContext';
import { format, startOfMonth, endOfMonth, subMonths } from 'date-fns';

export interface AttendanceStats {
  total: number;
  present: number;
  late: number;
  absent: number;
  halfDay: number;
  presentRate: number;
  lateRate: number;
  absentRate: number;
  halfDayRate: number;
}

export function useAttendance() {
  const { staff, attendanceRecords, getStaffAttendance } = useStaff();
  const [selectedStaffId, setSelectedStaffId] = useState<string>('all');
  const [currentMonth, setCurrentMonth] = useState<Date>(new Date());
  const [showAttendanceMarker, setShowAttendanceMarker] = useState<boolean>(false);
  
  // Pagination state
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [recordsPerPage, setRecordsPerPage] = useState<number>(5);

  // Filter active staff
  const activeStaff = staff.filter(s => s.status === 'active');

  // Get start and end dates for the selected month
  const startDate = format(startOfMonth(currentMonth), 'yyyy-MM-dd');
  const endDate = format(endOfMonth(currentMonth), 'yyyy-MM-dd');

  // Filter attendance records based on selected staff and date range
  const filteredRecords = selectedStaffId === 'all'
    ? attendanceRecords.filter(record => 
        record.date >= startDate && 
        record.date <= endDate
      )
    : getStaffAttendance(selectedStaffId).filter(record => 
        record.date >= startDate && 
        record.date <= endDate
      );

  // Group records by date
  const recordsByDate = filteredRecords.reduce((acc, record) => {
    if (!acc[record.date]) {
      acc[record.date] = [];
    }
    acc[record.date].push(record);
    return acc;
  }, {} as Record<string, AttendanceRecord[]>);

  // Sort dates in descending order
  const sortedDates = Object.keys(recordsByDate).sort((a, b) => 
    new Date(b).getTime() - new Date(a).getTime()
  );
  
  // Pagination logic
  const totalDates = sortedDates.length;
  const totalPages = Math.ceil(totalDates / recordsPerPage);
  
  // Get paginated dates
  const paginatedDates = useMemo(() => {
    const startIndex = (currentPage - 1) * recordsPerPage;
    const endIndex = startIndex + recordsPerPage;
    return sortedDates.slice(startIndex, endIndex);
  }, [sortedDates, currentPage, recordsPerPage]);
  
  // Handle page changes
  const goToPage = (page: number) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
    }
  };
  
  const nextPage = () => {
    if (currentPage < totalPages) {
      setCurrentPage(currentPage + 1);
    }
  };
  
  const prevPage = () => {
    if (currentPage > 1) {
      setCurrentPage(currentPage - 1);
    }
  };

  // Handle month navigation
  const previousMonth = () => {
    setCurrentMonth(prevMonth => subMonths(prevMonth, 1));
  };

  const nextMonth = () => {
    setCurrentMonth(prevMonth => subMonths(prevMonth, -1));
  };

  // Calculate attendance statistics
  const calculateStats = (records: AttendanceRecord[]): AttendanceStats => {
    const total = records.length;
    const present = records.filter(r => r.status === 'present').length;
    const late = records.filter(r => r.status === 'late').length;
    const absent = records.filter(r => r.status === 'absent').length;
    const halfDay = records.filter(r => r.status === 'half-day').length;

    return {
      total,
      present,
      late,
      absent,
      halfDay,
      presentRate: total > 0 ? (present / total) * 100 : 0,
      lateRate: total > 0 ? (late / total) * 100 : 0,
      absentRate: total > 0 ? (absent / total) * 100 : 0,
      halfDayRate: total > 0 ? (halfDay / total) * 100 : 0,
    };
  };

  const stats = calculateStats(filteredRecords);

  // Get selected staff member name
  const selectedStaffName = selectedStaffId === 'all' 
    ? 'All Staff' 
    : staff.find(s => s.id === selectedStaffId)?.name || '';

  return {
    staff,
    activeStaff,
    selectedStaffId,
    setSelectedStaffId,
    currentMonth,
    previousMonth,
    nextMonth,
    showAttendanceMarker,
    setShowAttendanceMarker,
    filteredRecords,
    recordsByDate,
    sortedDates,
    paginatedDates,
    stats,
    selectedStaffName,
    // Pagination
    currentPage,
    totalPages,
    goToPage,
    nextPage,
    prevPage,
    recordsPerPage,
    setRecordsPerPage
  };
}
