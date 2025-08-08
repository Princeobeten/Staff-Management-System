"use client"

import { useState, useMemo } from 'react';
import { useStaff, AttendanceRecord } from '@/context/StaffContext';
import { format, parseISO, startOfMonth, endOfMonth, subMonths } from 'date-fns';

export const useReports = () => {
  const { staff, getStaffAttendance, getAllAttendance } = useStaff();
  
  const [selectedStaff, setSelectedStaff] = useState<string>('all');
  const [startDate, setStartDate] = useState<string>(() => {
    const date = startOfMonth(subMonths(new Date(), 1));
    return format(date, 'yyyy-MM-dd');
  });
  const [endDate, setEndDate] = useState<string>(() => {
    const date = endOfMonth(subMonths(new Date(), 1));
    return format(date, 'yyyy-MM-dd');
  });
  
  // Pagination state
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [recordsPerPage, setRecordsPerPage] = useState<number>(10);

  // Get attendance records based on filters
  const getFilteredAttendance = (): AttendanceRecord[] => {
    if (selectedStaff === 'all') {
      return getAllAttendance(startDate, endDate);
    } else {
      return getStaffAttendance(selectedStaff, startDate, endDate);
    }
  };

  const filteredAttendance = getFilteredAttendance();

  // Calculate attendance statistics
  const calculateStats = () => {
    const totalDays = new Set(filteredAttendance.map(record => record.date)).size;
    const totalRecords = filteredAttendance.length;
    
    const presentCount = filteredAttendance.filter(record => record.status === 'present').length;
    const lateCount = filteredAttendance.filter(record => record.status === 'late').length;
    const absentCount = filteredAttendance.filter(record => record.status === 'absent').length;
    const halfDayCount = filteredAttendance.filter(record => record.status === 'half-day').length;
    
    const presentPercentage = totalRecords > 0 ? (presentCount / totalRecords) * 100 : 0;
    const latePercentage = totalRecords > 0 ? (lateCount / totalRecords) * 100 : 0;
    const absentPercentage = totalRecords > 0 ? (absentCount / totalRecords) * 100 : 0;
    const halfDayPercentage = totalRecords > 0 ? (halfDayCount / totalRecords) * 100 : 0;
    
    return {
      totalDays,
      totalRecords,
      presentCount,
      lateCount,
      absentCount,
      halfDayCount,
      presentPercentage,
      latePercentage,
      absentPercentage,
      halfDayPercentage,
    };
  };

  const stats = calculateStats();

  // Prepare data for attendance chart
  const chartData = {
    labels: ['Present', 'Late', 'Absent', 'Half Day'],
    datasets: [
      {
        label: 'Attendance Distribution',
        data: [stats.presentCount, stats.lateCount, stats.absentCount, stats.halfDayCount],
        backgroundColor: [
          'rgba(34, 197, 94, 0.6)',
          'rgba(234, 179, 8, 0.6)',
          'rgba(239, 68, 68, 0.6)',
          'rgba(79, 70, 229, 0.6)',
        ],
        borderColor: [
          'rgb(34, 197, 94)',
          'rgb(234, 179, 8)',
          'rgb(239, 68, 68)',
          'rgb(79, 70, 229)',
        ],
        borderWidth: 1,
      },
    ],
  };

  // Prepare data for staff comparison chart (if all staff selected)
  const prepareStaffComparisonData = () => {
    if (selectedStaff !== 'all') return null;

    const staffData: Record<string, { present: number; late: number; absent: number; halfDay: number }> = {};
    
    // Initialize data for each staff member
    staff.forEach(member => {
      if (member.status === 'active') {
        staffData[member.id] = { present: 0, late: 0, absent: 0, halfDay: 0 };
      }
    });
    
    // Count attendance for each staff member
    filteredAttendance.forEach(record => {
      if (staffData[record.staffId]) {
        if (record.status === 'present') staffData[record.staffId].present++;
        else if (record.status === 'late') staffData[record.staffId].late++;
        else if (record.status === 'absent') staffData[record.staffId].absent++;
        else if (record.status === 'half-day') staffData[record.staffId].halfDay++;
      }
    });
    
    // Prepare chart data
    const labels = staff
      .filter(member => member.status === 'active')
      .map(member => member.name.split(' ')[0]); // Use first name only for brevity
    
    const presentData = staff
      .filter(member => member.status === 'active')
      .map(member => staffData[member.id].present);
    
    const lateData = staff
      .filter(member => member.status === 'active')
      .map(member => staffData[member.id].late);
    
    const absentData = staff
      .filter(member => member.status === 'active')
      .map(member => staffData[member.id].absent);
    
    return {
      labels,
      datasets: [
        {
          label: 'Present',
          data: presentData,
          backgroundColor: 'rgba(34, 197, 94, 0.6)',
          borderColor: 'rgb(34, 197, 94)',
          borderWidth: 1,
        },
        {
          label: 'Late',
          data: lateData,
          backgroundColor: 'rgba(234, 179, 8, 0.6)',
          borderColor: 'rgb(234, 179, 8)',
          borderWidth: 1,
        },
        {
          label: 'Absent',
          data: absentData,
          backgroundColor: 'rgba(239, 68, 68, 0.6)',
          borderColor: 'rgb(239, 68, 68)',
          borderWidth: 1,
        },
      ],
    };
  };

  const staffComparisonData = prepareStaffComparisonData();

  // Group attendance records by date for the detailed table
  const attendanceByDate = filteredAttendance.reduce<Record<string, AttendanceRecord[]>>(
    (acc, record) => {
      if (!acc[record.date]) {
        acc[record.date] = [];
      }
      acc[record.date].push(record);
      return acc;
    },
    {}
  );

  // Sort dates in descending order
  const sortedDates = Object.keys(attendanceByDate).sort((a, b) => 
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

  return {
    staff,
    selectedStaff,
    setSelectedStaff,
    startDate,
    setStartDate,
    endDate,
    setEndDate,
    stats,
    chartData,
    staffComparisonData,
    attendanceByDate,
    sortedDates,
    paginatedDates,
    // Pagination
    currentPage,
    totalPages,
    goToPage,
    nextPage,
    prevPage,
    recordsPerPage,
    setRecordsPerPage
  };
};
