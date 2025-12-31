import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Plus, Search, Shield, Trash2, Edit, Key } from "lucide-react";
import { cn } from "../../lib/utils";
import { Button } from "../../components/ui/Button";
import { Input } from "../../components/ui/Input";
import { Card } from "../../components/ui/Card";
import { Dialog } from "../../components/ui/Dialog";
import { Select } from "../../components/ui/Select";
import { authService } from "../../services/authService";

export default function UserManagement() {
    const [users, setUsers] = useState<any[]>([]);
    const [isAddModalOpen, setAddModalOpen] = useState(false);
    const [isResetModalOpen, setResetModalOpen] = useState(false);
    const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
    const [searchTerm, setSearchTerm] = useState("");
    const [loading, setLoading] = useState(false);

    // New User Form State
    const [newUser, setNewUser] = useState({ username: "", email: "", role: "HR", password: "" });
    // Reset Password State
    const [newPassword, setNewPassword] = useState("");

    const fetchUsers = async () => {
        try {
            const data = await authService.getAllUsers();
            setUsers(data);
        } catch (err) {
            console.error("Failed to fetch users", err);
        }
    };

    useEffect(() => {
        fetchUsers();
    }, []);

    const handleAddUser = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        try {
            const userData = {
                ...newUser,
                username: newUser.username.trim(),
                email: newUser.email.trim(),
                password: newUser.password.trim(),
            };

            await authService.register(userData);
            await fetchUsers();
            setAddModalOpen(false);
            setNewUser({ username: "", email: "", role: "HR", password: "" });
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleResetPassword = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedUserId) return;
        setLoading(true);
        try {
            await authService.resetPassword(selectedUserId, newPassword);
            alert("Password updated successfully");
            setResetModalOpen(false);
            setNewPassword("");
        } catch (err) {
            console.error(err);
            alert("Failed to reset password");
        } finally {
            setLoading(false);
        }
    };

    const filteredUsers = users.filter(user =>
        user.username?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.email?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-white/60">
                        User Management
                    </h1>
                    <p className="text-white/60 mt-1">Manage system access and roles</p>
                </div>
                <Button onClick={() => setAddModalOpen(true)} className="gap-2">
                    <Plus size={18} /> Add User
                </Button>
            </div>

            <Card className="p-0 overflow-hidden border-white/5 bg-white/5">
                <div className="p-4 border-b border-white/10">
                    <div className="relative max-w-sm">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-white/40" />
                        <Input
                            placeholder="Search users..."
                            className="pl-9 bg-black/20 border-white/5"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-white/5 text-white/60 uppercase text-xs">
                            <tr>
                                <th className="px-6 py-4 font-medium">User</th>
                                <th className="px-6 py-4 font-medium">Role</th>
                                <th className="px-6 py-4 font-medium">Status</th>
                                <th className="px-6 py-4 font-medium text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5">
                            {filteredUsers.map((user, index) => (
                                <motion.tr
                                    key={user.id}
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: index * 0.05 }}
                                    className="hover:bg-white/5 transition-colors group"
                                >
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-3">
                                            <div className="h-8 w-8 rounded-full bg-gradient-to-tr from-primary/80 to-secondary/80 flex items-center justify-center font-bold text-xs">
                                                {user.username?.charAt(0).toUpperCase()}
                                            </div>
                                            <div>
                                                <div className="font-medium text-white">{user.username}</div>
                                                <div className="text-white/40 text-xs">{user.email}</div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-2">
                                            <Shield size={14} className={cn(
                                                user.role === "Admin" ? "text-primary" :
                                                    user.role === "HR" ? "text-secondary" : "text-emerald-400"
                                            )} />
                                            <span className="text-white/80">{user.role}</span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className={cn(
                                            "px-2 py-1 rounded-full text-xs font-medium border",
                                            user.status === "Active"
                                                ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                                                : "bg-red-500/10 text-red-400 border-red-500/20"
                                        )}>
                                            {user.status}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                className="h-8 w-8 p-0 text-amber-400 hover:text-amber-300"
                                                title="Reset Password"
                                                onClick={() => {
                                                    setSelectedUserId(user.id);
                                                    setResetModalOpen(true);
                                                }}
                                            >
                                                <Key size={14} />
                                            </Button>
                                            <Button variant="ghost" size="sm" className="h-8 w-8 p-0"><Edit size={14} /></Button>
                                            <Button variant="ghost" size="sm" className="h-8 w-8 p-0 text-red-400 hover:text-red-300"><Trash2 size={14} /></Button>
                                        </div>
                                    </td>
                                </motion.tr>
                            ))}
                        </tbody>
                    </table>
                    {filteredUsers.length === 0 && (
                        <div className="p-8 text-center text-white/40">No users found.</div>
                    )}
                </div>
            </Card>

            <Dialog
                isOpen={isAddModalOpen}
                onClose={() => setAddModalOpen(false)}
                title="Create New User"
            >
                <form onSubmit={handleAddUser} className="space-y-4 pt-4">
                    <div className="space-y-2">
                        <label className="text-sm font-medium text-white/80">Username</label>
                        <Input
                            required
                            placeholder="e.g. John Doe"
                            value={newUser.username}
                            onChange={(e) => setNewUser({ ...newUser, username: e.target.value })}
                        />
                    </div>
                    <div className="space-y-2">
                        <label className="text-sm font-medium text-white/80">Email Address</label>
                        <Input
                            required
                            type="email"
                            placeholder="e.g. john@example.com"
                            value={newUser.email}
                            onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
                        />
                    </div>
                    <div className="space-y-2">
                        <label className="text-sm font-medium text-white/80">Default Password</label>
                        <Input
                            required
                            type="text"
                            placeholder="e.g. password123"
                            value={newUser.password}
                            onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
                        />
                    </div>
                    <div className="space-y-2">
                        <label className="text-sm font-medium text-white/80">Role</label>
                        <Select
                            value={newUser.role}
                            onChange={(e) => setNewUser({ ...newUser, role: e.target.value })}
                        >
                            <option value="Admin">Admin</option>
                            <option value="HR">HR User</option>
                            <option value="Technical">Technical User</option>
                        </Select>
                    </div>
                    <div className="pt-4 flex justify-end gap-3">
                        <Button type="button" variant="ghost" onClick={() => setAddModalOpen(false)}>Cancel</Button>
                        <Button type="submit" disabled={loading}>Create User</Button>
                    </div>
                </form>
            </Dialog>

            <Dialog
                isOpen={isResetModalOpen}
                onClose={() => setResetModalOpen(false)}
                title="Reset Password"
            >
                <form onSubmit={handleResetPassword} className="space-y-4 pt-4">
                    <div className="space-y-2">
                        <label className="text-sm font-medium text-white/80">New Password</label>
                        <Input
                            required
                            type="text"
                            placeholder="Enter new password"
                            value={newPassword}
                            onChange={(e) => setNewPassword(e.target.value)}
                        />
                    </div>
                    <div className="pt-4 flex justify-end gap-3">
                        <Button type="button" variant="ghost" onClick={() => setResetModalOpen(false)}>Cancel</Button>
                        <Button type="submit" disabled={loading}>Update Password</Button>
                    </div>
                </form>
            </Dialog>
        </div>
    );
}
