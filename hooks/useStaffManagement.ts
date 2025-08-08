"use client"

import { useState } from 'react';
import { useStaff, Staff } from '@/context/StaffContext';

export interface NewStaffData {
  name: string;
  email: string;
  position: string;
  department: string;
  joinDate: string;
  phone: string;
  status: 'active' | 'inactive';
}

export function useStaffManagement() {
  const { staff, addStaff, removeStaff, toggleStaffStatus } = useStaff();
  const [searchTerm, setSearchTerm] = useState('');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [staffToDelete, setStaffToDelete] = useState<Staff | null>(null);
  const [newStaff, setNewStaff] = useState<NewStaffData>({
    name: '',
    email: '',
    position: '',
    department: '',
    joinDate: '',
    phone: '',
    status: 'active',
  });

  // Filter staff based on search term
  const filteredStaff = staff.filter((member) => {
    const searchLower = searchTerm.toLowerCase();
    return (
      member.name.toLowerCase().includes(searchLower) ||
      member.email.toLowerCase().includes(searchLower) ||
      member.position.toLowerCase().includes(searchLower) ||
      member.department.toLowerCase().includes(searchLower)
    );
  });

  // Handle form input changes
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setNewStaff({ ...newStaff, [name]: value });
  };

  // Handle form submission
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    addStaff(newStaff);
    setNewStaff({
      name: '',
      email: '',
      position: '',
      department: '',
      joinDate: '',
      phone: '',
      status: 'active',
    });
    setIsAddModalOpen(false);
  };

  // Handle staff deletion
  const handleDelete = () => {
    if (staffToDelete) {
      removeStaff(staffToDelete.id);
      setStaffToDelete(null);
      setIsDeleteModalOpen(false);
    }
  };

  // Open delete confirmation modal
  const openDeleteModal = (member: Staff) => {
    setStaffToDelete(member);
    setIsDeleteModalOpen(true);
  };

  return {
    staff,
    filteredStaff,
    searchTerm,
    setSearchTerm,
    isAddModalOpen,
    setIsAddModalOpen,
    isDeleteModalOpen,
    setIsDeleteModalOpen,
    staffToDelete,
    newStaff,
    handleInputChange,
    handleSubmit,
    handleDelete,
    openDeleteModal,
    toggleStaffStatus
  };
}
