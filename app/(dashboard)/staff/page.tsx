"use client";

import React, { useState } from 'react';
import { useStaffManagement } from '../../../hooks/useStaffManagement';
import { 
  PlusIcon, 
  MagnifyingGlassIcon, 
  PencilIcon, 
  TrashIcon,
  XMarkIcon,
  CheckCircleIcon,
  XCircleIcon,
  InformationCircleIcon
} from '@heroicons/react/24/outline';

export default function StaffManagementPage() {
  const {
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
  } = useStaffManagement();
  
  // State for managing status toggle confirmation and loading states
  const [confirmingStatus, setConfirmingStatus] = useState<string | null>(null);
  const [loadingStatus, setLoadingStatus] = useState<string | null>(null);
  const [showStatusInfo, setShowStatusInfo] = useState(false);

  return (
    <div className="px-4 sm:px-6 lg:px-8">
      <div className="sm:flex sm:items-center sm:justify-between">
        <h1 className="text-2xl font-semibold text-gray-900">Staff Management</h1>
        <div className="mt-4 sm:mt-0">
          <button
            type="button"
            onClick={() => setIsAddModalOpen(true)}
            className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
          >
            <PlusIcon className="-ml-1 mr-2 h-5 w-5" aria-hidden="true" />
            Add Staff
          </button>
        </div>
      </div>

      {/* Search */}
      <div className="mt-6">
        <div className="relative rounded-md shadow-sm">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <MagnifyingGlassIcon className="h-5 w-5 text-gray-400" aria-hidden="true" />
          </div>
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="focus:ring-blue-500 p-2 border text-gray-600 focus:border-blue-500 block w-full pl-10 sm:text-sm border-gray-300 rounded-md"
            placeholder="Search staff by name, email, position, or department"
          />
        </div>
      </div>

      {/* Staff Table */}
      <div className="mt-8 flex flex-col">
        <div className="-my-2 -mx-4 overflow-x-auto sm:-mx-6 lg:-mx-8">
          <div className="inline-block min-w-full py-2 align-middle md:px-6 lg:px-8">
            <div className="overflow-hidden shadow ring-1 ring-black ring-opacity-5 md:rounded-lg">
              <table className="min-w-full divide-y divide-gray-300">
                <thead className="bg-gray-50">
                  <tr>
                    <th
                      scope="col"
                      className="py-3.5 pl-4 pr-3 text-left text-sm font-semibold text-gray-900 sm:pl-6"
                    >
                      Name
                    </th>
                    <th
                      scope="col"
                      className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900"
                    >
                      Position
                    </th>
                    <th
                      scope="col"
                      className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900"
                    >
                      Department
                    </th>
                    <th
                      scope="col"
                      className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900"
                    >
                      Email
                    </th>
                    <th
                      scope="col"
                      className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900"
                    >
                      Status
                    </th>
                    <th
                      scope="col"
                      className="relative py-3.5 pl-3 pr-4 sm:pr-6"
                    >
                      <span className="sr-only">Actions</span>
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 bg-white">
                  {filteredStaff.map((member) => (
                    <tr key={member.id}>
                      <td className="whitespace-nowrap py-4 pl-4 pr-3 text-sm font-medium text-gray-900 sm:pl-6">
                        {member.name}
                      </td>
                      <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                        {member.position}
                      </td>
                      <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                        {member.department}
                      </td>
                      <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                        {member.email}
                      </td>
                      <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                        <div className="flex items-center">
                          <span
                            className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                              member.status === 'active'
                                ? 'bg-green-100 text-green-800'
                                : 'bg-red-100 text-red-800'
                            } transition-all duration-300`}
                          >
                            {member.status.charAt(0).toUpperCase() + member.status.slice(1)}
                          </span>
                          
                          {confirmingStatus === member.id ? (
                            <div className="ml-2 flex items-center space-x-1">
                              <button
                                type="button"
                                onClick={() => {
                                  setLoadingStatus(member.id);
                                  toggleStaffStatus(member.id);
                                  setTimeout(() => {
                                    setLoadingStatus(null);
                                    setConfirmingStatus(null);
                                  }, 500);
                                }}
                                className="p-1 rounded-full bg-green-50 text-green-600 hover:bg-green-100 transition-colors duration-200"
                                title="Confirm status change"
                              >
                                <CheckCircleIcon className="h-5 w-5" aria-hidden="true" />
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmingStatus(null)}
                                className="p-1 rounded-full bg-red-50 text-red-600 hover:bg-red-100 transition-colors duration-200"
                                title="Cancel status change"
                              >
                                <XMarkIcon className="h-5 w-5" aria-hidden="true" />
                              </button>
                            </div>
                          ) : loadingStatus === member.id ? (
                            <div className="ml-2 p-1">
                              <div className="h-5 w-5 border-2 border-t-blue-600 border-blue-200 rounded-full animate-spin"></div>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmingStatus(member.id)}
                              className={`ml-2 p-1 rounded-full ${
                                member.status === 'active' 
                                  ? 'text-green-600 hover:bg-green-100' 
                                  : 'text-red-600 hover:bg-red-100'
                              } transition-all duration-200 transform hover:scale-110`}
                              title={`Change status to ${
                                member.status === 'active' ? 'inactive' : 'active'
                              }`}
                            >
                              {member.status === 'active' ? (
                                <CheckCircleIcon className="h-5 w-5" aria-hidden="true" />
                              ) : (
                                <XCircleIcon className="h-5 w-5" aria-hidden="true" />
                              )}
                            </button>
                          )}
                          
                          {/* Status info tooltip button */}
                          <button 
                            className="ml-1 text-gray-400 hover:text-gray-600 transition-colors duration-200"
                            onClick={() => setShowStatusInfo(!showStatusInfo)}
                            title="What do these statuses mean?"
                          >
                            <InformationCircleIcon className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                      <td className="relative whitespace-nowrap py-4 pl-3 pr-4 text-right text-sm font-medium sm:pr-6">
                        <div className="flex justify-end space-x-2">
                          <button
                            type="button"
                            className="p-1 rounded-full text-red-600 hover:text-red-900 hover:bg-red-50 transition-colors duration-200"
                            onClick={() => openDeleteModal(member)}
                            title={`Delete ${member.name}`}
                          >
                            <TrashIcon className="h-5 w-5" aria-hidden="true" />
                            <span className="sr-only">Delete {member.name}</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      {/* Add Staff Modal */}
      {isAddModalOpen && (
        <div className="fixed z-10 inset-0 overflow-y-auto">
          <div className="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
            <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" aria-hidden="true"></div>
            <span className="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">&#8203;</span>
            <div className="inline-block align-bottom bg-white rounded-lg px-4 pt-5 pb-4 text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full sm:p-6">
              <div className="absolute top-0 right-0 pt-4 pr-4">
                <button
                  type="button"
                  className="bg-white rounded-md text-gray-400 hover:text-gray-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                  onClick={() => setIsAddModalOpen(false)}
                >
                  <span className="sr-only">Close</span>
                  <XMarkIcon className="h-6 w-6" aria-hidden="true" />
                </button>
              </div>
              <div>
                <div className="mt-3 text-center sm:mt-0 sm:ml-4 sm:text-left">
                  <h3 className="text-lg leading-6 font-medium text-gray-900">Add New Staff</h3>
                  <div className="mt-2">
                    <form onSubmit={handleSubmit}>
                      <div className="grid grid-cols-1 gap-y-6 gap-x-4 sm:grid-cols-6">
                        <div className="sm:col-span-3">
                          <label htmlFor="name" className="block text-sm font-medium text-gray-700">
                            Full Name
                          </label>
                          <div className="mt-1">
                            <input
                              type="text"
                              name="name"
                              id="name"
                              required
                              value={newStaff.name}
                              onChange={handleInputChange}
                              className="shadow-sm focus:ring-blue-500 border p-2 text-gray-600 focus:border-blue-500 block w-full sm:text-sm border-gray-300 rounded-md"
                              placeholder="John Doe"
                            />
                          </div>
                        </div>

                        <div className="sm:col-span-3">
                          <label htmlFor="email" className="block text-sm font-medium text-gray-700">
                            Email
                          </label>
                          <div className="mt-1">
                            <input
                              type="email"
                              name="email"
                              id="email"
                              required
                              value={newStaff.email}
                              onChange={handleInputChange}
                              className="shadow-sm focus:ring-blue-500 border p-2 text-gray-600 focus:border-blue-500 block w-full sm:text-sm border-gray-300 rounded-md"
                              placeholder="johndoe@example.com"
                            />
                          </div>
                        </div>

                        <div className="sm:col-span-3">
                          <label htmlFor="position" className="block text-sm font-medium text-gray-700">
                            Position
                          </label>
                          <div className="mt-1">
                            <input
                              type="text"
                              name="position"
                              id="position"
                              required
                              value={newStaff.position}
                              onChange={handleInputChange}
                              className="shadow-sm focus:ring-blue-500 border p-2 text-gray-600 focus:border-blue-500 block w-full sm:text-sm border-gray-300 rounded-md"
                              placeholder="Software Engineer"
                            />
                          </div>
                        </div>

                        <div className="sm:col-span-3">
                          <label htmlFor="department" className="block text-sm font-medium text-gray-700">
                            Department
                          </label>
                          <div className="mt-1">
                            <input
                              type="text"
                              name="department"
                              id="department"
                              required
                              value={newStaff.department}
                              onChange={handleInputChange}
                              className="shadow-sm focus:ring-blue-500 border p-2 text-gray-600 focus:border-blue-500 block w-full sm:text-sm border-gray-300 rounded-md"
                              placeholder="IT Department"
                            />
                          </div>
                        </div>

                        <div className="sm:col-span-3">
                          <label htmlFor="joinDate" className="block text-sm font-medium text-gray-700">
                            Join Date
                          </label>
                          <div className="mt-1">
                            <input
                              type="date"
                              name="joinDate"
                              id="joinDate"
                              required
                              value={newStaff.joinDate}
                              onChange={handleInputChange}
                              className="shadow-sm focus:ring-blue-500 border p-2 text-gray-600 focus:border-blue-500 block w-full sm:text-sm border-gray-300 rounded-md"
                              placeholder="YYYY-MM-DD"
                            />
                          </div>
                        </div>

                        <div className="sm:col-span-3">
                          <label htmlFor="phone" className="block text-sm font-medium text-gray-700">
                            Phone
                          </label>
                          <div className="mt-1">
                            <input
                              type="text"
                              name="phone"
                              id="phone"
                              required
                              value={newStaff.phone}
                              onChange={handleInputChange}
                              className="shadow-sm focus:ring-blue-500 border p-2 text-gray-600 focus:border-blue-500 block w-full sm:text-sm border-gray-300 rounded-md"
                              placeholder="+1 (123) 456-7890"
                            />
                          </div>
                        </div>

                        <div className="sm:col-span-3">
                          <label htmlFor="status" className="block text-sm font-medium text-gray-700">
                            Status
                          </label>
                          <div className="mt-1">
                            <select
                              id="status"
                              name="status"
                              value={newStaff.status}
                              onChange={handleInputChange}
                              className="shadow-sm focus:ring-blue-500 border p-2 text-gray-600 focus:border-blue-500 block w-full sm:text-sm border-gray-300 rounded-md"
                            >
                              <option value="active">Active</option>
                              <option value="inactive">Inactive</option>
                            </select>
                          </div>
                        </div>
                      </div>

                      <div className="mt-5 sm:mt-6 sm:grid sm:grid-cols-2 sm:gap-3 sm:grid-flow-row-dense">
                        <button
                          type="submit"
                          className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-blue-600 text-base font-medium text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 sm:col-start-2 sm:text-sm"
                        >
                          Add Staff
                        </button>
                        <button
                          type="button"
                          className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 sm:mt-0 sm:col-start-1 sm:text-sm"
                          onClick={() => setIsAddModalOpen(false)}
                        >
                          Cancel
                        </button>
                      </div>
                    </form>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {isDeleteModalOpen && staffToDelete && (
        <div className="fixed z-10 inset-0 overflow-y-auto">
          <div className="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
            <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" aria-hidden="true"></div>
            <span className="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">&#8203;</span>
            <div className="inline-block align-bottom bg-white rounded-lg px-4 pt-5 pb-4 text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full sm:p-6">
              <div className="sm:flex sm:items-start">
                <div className="mx-auto flex-shrink-0 flex items-center justify-center h-12 w-12 rounded-full bg-red-100 sm:mx-0 sm:h-10 sm:w-10">
                  <TrashIcon className="h-6 w-6 text-red-600" aria-hidden="true" />
                </div>
                <div className="mt-3 text-center sm:mt-0 sm:ml-4 sm:text-left">
                  <h3 className="text-lg leading-6 font-medium text-gray-900">Delete Staff</h3>
                  <div className="mt-2">
                    <p className="text-sm text-gray-500">
                      Are you sure you want to delete {staffToDelete.name}? This action cannot be undone.
                    </p>
                  </div>
                </div>
              </div>
              <div className="mt-5 sm:mt-4 sm:flex sm:flex-row-reverse">
                <button
                  type="button"
                  className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-red-600 text-base font-medium text-white hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 sm:ml-3 sm:w-auto sm:text-sm"
                  onClick={handleDelete}
                >
                  Delete
                </button>
                <button
                  type="button"
                  className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 sm:mt-0 sm:w-auto sm:text-sm"
                  onClick={() => setIsDeleteModalOpen(false)}
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
          {/* Status Info Modal */}
      {showStatusInfo && (
        <div className="fixed -top-1/4 z-10 inset-0 overflow-y-auto">
          <div className="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
            <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" aria-hidden="true" onClick={() => setShowStatusInfo(false)}></div>
            <span className="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">&#8203;</span>
            <div className="inline-block align-bottom bg-white rounded-lg px-4 pt-5 pb-4 text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full sm:p-6">
              <div className="absolute top-0 right-0 pt-4 pr-4">
                <button
                  type="button"
                  className="bg-white rounded-md text-gray-400 hover:text-gray-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                  onClick={() => setShowStatusInfo(false)}
                >
                  <span className="sr-only">Close</span>
                  <XMarkIcon className="h-6 w-6" aria-hidden="true" />
                </button>
              </div>
              <div>
                <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-blue-100">
                  <InformationCircleIcon className="h-6 w-6 text-blue-600" aria-hidden="true" />
                </div>
                <div className="mt-3 text-center sm:mt-5">
                  <h3 className="text-lg leading-6 font-medium text-gray-900">Staff Status Information</h3>
                  <div className="mt-4 text-left">
                    <div className="space-y-4">
                      <div className="flex items-center">
                        <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">
                          Active
                        </span>
                        <CheckCircleIcon className="ml-2 h-5 w-5 text-green-600" />
                        <p className="ml-2 text-sm text-gray-500">Active staff members can mark attendance and appear in attendance reports.</p>
                      </div>
                      <div className="flex items-center">
                        <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-red-100 text-red-800">
                          Inactive
                        </span>
                        <XCircleIcon className="ml-2 h-5 w-5 text-red-600" />
                        <p className="ml-2 text-sm text-gray-500">Inactive staff members are hidden from attendance marking and reports.</p>
                      </div>
                      <div className="mt-4 text-sm text-gray-500">
                        <p>Click the status icon to toggle between active and inactive. This is useful when staff are on leave or no longer with the organization but you want to keep their records.</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="mt-5 sm:mt-6">
                <button
                  type="button"
                  className="inline-flex justify-center w-full rounded-md border border-transparent shadow-sm px-4 py-2 bg-blue-600 text-base font-medium text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 sm:text-sm"
                  onClick={() => setShowStatusInfo(false)}
                >
                  Got it
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
