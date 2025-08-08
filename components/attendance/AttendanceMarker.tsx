"use client";

import React, { useState, useEffect } from 'react';
import { useStaff, Staff } from '../../context/StaffContext';
import { format } from 'date-fns';

export default function AttendanceMarker() {
  const { staff, markAttendance, attendanceRecords, updateAttendance } = useStaff();
  const [selectedDate, setSelectedDate] = useState<string>(format(new Date(), 'yyyy-MM-dd'));
  const [attendanceStatus, setAttendanceStatus] = useState<Record<string, string>>({});
  const [checkInTimes, setCheckInTimes] = useState<Record<string, string>>({});
  const [checkOutTimes, setCheckOutTimes] = useState<Record<string, string>>({});
  const [successMessage, setSuccessMessage] = useState<string>('');
  
  // Current time for new check-ins
  const [currentTime, setCurrentTime] = useState<string>(format(new Date(), 'HH:mm:ss'));
  
  // Update current time every minute
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(format(new Date(), 'HH:mm:ss'));
    }, 60000);
    
    return () => clearInterval(timer);
  }, []);
  
  // Load existing attendance records for the selected date
  useEffect(() => {
    const todaysRecords = attendanceRecords.filter(record => record.date === selectedDate);
    
    const statuses: Record<string, string> = {};
    const checkIns: Record<string, string> = {};
    const checkOuts: Record<string, string> = {};
    
    todaysRecords.forEach(record => {
      statuses[record.staffId] = record.status;
      if (record.checkIn) checkIns[record.staffId] = record.checkIn;
      if (record.checkOut) checkOuts[record.staffId] = record.checkOut;
    });
    
    setAttendanceStatus(statuses);
    setCheckInTimes(checkIns);
    setCheckOutTimes(checkOuts);
  }, [selectedDate, attendanceRecords]);

  // Filter only active staff
  const activeStaff = staff.filter(member => member.status === 'active');

  // Handle status change for a staff member
  const handleStatusChange = (staffId: string, status: string) => {
    setAttendanceStatus(prev => ({
      ...prev,
      [staffId]: status
    }));
    
    // If status is changed to present/late/half-day and no check-in time, set current time
    if (status && status !== 'absent' && !checkInTimes[staffId]) {
      handleCheckInChange(staffId, currentTime);
    }
    
    // If status is changed to absent, clear check times
    if (status === 'absent') {
      handleCheckInChange(staffId, '');
      handleCheckOutChange(staffId, '');
    }
  };
  
  // Handle check-in time change
  const handleCheckInChange = (staffId: string, time: string) => {
    setCheckInTimes(prev => ({
      ...prev,
      [staffId]: time
    }));
  };
  
  // Handle check-out time change
  const handleCheckOutChange = (staffId: string, time: string) => {
    setCheckOutTimes(prev => ({
      ...prev,
      [staffId]: time
    }));
  };

  // Handle form submission
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Mark attendance for each staff member
    Object.entries(attendanceStatus).forEach(([staffId, status]) => {
      // Find if there's an existing record for this staff and date
      const existingRecord = attendanceRecords.find(
        record => record.staffId === staffId && record.date === selectedDate
      );
      
      if (existingRecord) {
        // Update existing record
        updateAttendance(existingRecord.id, {
          status: status as 'present' | 'absent' | 'late' | 'half-day',
          checkIn: checkInTimes[staffId] || '',
          checkOut: checkOutTimes[staffId] || null
        });
      } else {
        // Create new record with custom check-in/out times
        markAttendance(
          staffId, 
          status as 'present' | 'absent' | 'late' | 'half-day',
          selectedDate
        );
        
        // Find the newly created record to update check times if needed
        const newRecord = attendanceRecords.find(
          record => record.staffId === staffId && record.date === selectedDate
        );
        
        if (newRecord && (checkInTimes[staffId] || checkOutTimes[staffId])) {
          updateAttendance(newRecord.id, {
            checkIn: checkInTimes[staffId] || '',
            checkOut: checkOutTimes[staffId] || null
          });
        }
      }
    });
    
    // Show success message
    setSuccessMessage('Attendance marked successfully!');
    
    // Clear success message after 3 seconds
    setTimeout(() => {
      setSuccessMessage('');
    }, 3000);
  };

  return (
    <div className="bg-white shadow overflow-hidden sm:rounded-lg">
      <div className="px-4 py-5 sm:px-6">
        <h3 className="text-lg leading-6 font-medium text-gray-900">Mark Attendance</h3>
        <p className="mt-1 max-w-2xl text-sm text-gray-500">
          Select date and mark attendance for staff members.
        </p>
      </div>
      
      <form onSubmit={handleSubmit}>
        <div className="border-t border-gray-200 px-4 py-5 sm:p-6">
          <div className="mb-6">
            <label htmlFor="date" className="block text-sm font-medium text-gray-700">
              Date
            </label>
            <input
              type="date"
              id="date"
              name="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="mt-1 block w-full sm:w-64 text-gray-600 p-2 border shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm border-gray-300 rounded-md"
            />
          </div>
          
          {successMessage && (
            <div className="mb-4 bg-green-50 border-l-4 border-green-400 p-4">
              <div className="flex">
                <div className="flex-shrink-0">
                  <svg className="h-5 w-5 text-green-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                </div>
                <div className="ml-3">
                  <p className="text-sm text-green-700">{successMessage}</p>
                </div>
              </div>
            </div>
          )}
          
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Staff Name
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Department
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Check-in
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Check-out
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {activeStaff.map((member) => (
                  <tr key={member.id}>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="flex-shrink-0 h-10 w-10">
                          <div className="h-10 w-10 rounded-full bg-blue-500 flex items-center justify-center text-white font-bold">
                            {member.name.charAt(0)}
                          </div>
                        </div>
                        <div className="ml-4">
                          <div className="text-sm font-medium text-gray-900">{member.name}</div>
                          <div className="text-sm text-gray-500">{member.position}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">{member.department}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <select
                        value={attendanceStatus[member.id] || ''}
                        onChange={(e) => handleStatusChange(member.id, e.target.value)}
                        className="block w-full px-2 pr-10 py-2 border text-gray-600 border-gray-300 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm rounded-md"
                      >
                        <option value="">Select status</option>
                        <option value="present">Present</option>
                        <option value="late">Late</option>
                        <option value="absent">Absent</option>
                        <option value="half-day">Half Day</option>
                      </select>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <input
                        type="time"
                        step="1"
                        value={checkInTimes[member.id] || ''}
                        onChange={(e) => handleCheckInChange(member.id, e.target.value)}
                        className="block w-full px-2 pr-3 py-2 text-gray-600 border border-gray-300 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm rounded-md"
                        disabled={attendanceStatus[member.id] === 'absent'}
                      />
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <input
                        type="time"
                        step="1"
                        value={checkOutTimes[member.id] || ''}
                        onChange={(e) => handleCheckOutChange(member.id, e.target.value)}
                        className="block w-full px-2 pr-3 py-2 text-gray-600 border border-gray-300 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm rounded-md"
                        disabled={attendanceStatus[member.id] === 'absent'}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        
        <div className="px-4 py-3 bg-gray-50 text-right sm:px-6">
          <button
            type="submit"
            className="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
          >
            Save Attendance
          </button>
        </div>
      </form>
    </div>
  );
}
