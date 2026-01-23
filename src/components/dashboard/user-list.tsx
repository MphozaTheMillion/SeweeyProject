"use client";

import { useEffect, useState } from "react";
import type { User } from "@/lib/auth";
import { getAllUsers } from "@/lib/auth";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { Loader2, Check, Ban, UserX, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { format } from "date-fns";

export function UserList() {
    const [users, setUsers] = useState<User[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchUsers = async () => {
            setIsLoading(true);
            const allUsers = await getAllUsers();
            // Sorting to show most recent logins first
            const sorted = allUsers.sort((a, b) => {
                const dateA = a.lastLogin ? new Date(a.lastLogin).getTime() : 0;
                const dateB = b.lastLogin ? new Date(b.lastLogin).getTime() : 0;
                return dateB - dateA;
            });
            setUsers(sorted);
            setIsLoading(false);
        };
        fetchUsers();
    }, []);
    
    const getFullName = (user: User) => {
        return user.type === 'student' ? user.name : user.fullName;
    }

    const formatUserType = (type: string) => {
        if (type === 'staff') return 'Campus Staff';
        return type.charAt(0).toUpperCase() + type.slice(1);
    }
    
    return (
        <div className="border rounded-lg bg-white shadow-sm overflow-hidden">
            <Table>
                <TableHeader>
                    <TableRow className="bg-muted/50 hover:bg-muted/50">
                        <TableHead>Full Name</TableHead>
                        <TableHead>Email</TableHead>
                        <TableHead>User Type</TableHead>
                        <TableHead>Card Status</TableHead>
                        <TableHead>Last Login</TableHead>
                        <TableHead className="text-center">Activate</TableHead>
                        <TableHead className="text-center">Suspend</TableHead>
                        <TableHead className="text-center">Revoke</TableHead>
                        <TableHead className="text-center">Remove</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {isLoading ? (
                        <TableRow>
                            <TableCell colSpan={9} className="h-60 text-center">
                                <Loader2 className="mx-auto h-8 w-8 animate-spin text-primary" />
                            </TableCell>
                        </TableRow>
                    ) : users.length > 0 ? (
                        users.map((user) => (
                            <TableRow key={user.id}>
                                <TableCell className="font-medium">{getFullName(user)}</TableCell>
                                <TableCell>{user.email}</TableCell>
                                <TableCell>{formatUserType(user.type)}</TableCell>
                                <TableCell>
                                    <Badge 
                                        variant={user.cardStatus === 'Active' ? 'default' : 'outline'}
                                        className={user.cardStatus === 'Active' 
                                            ? 'bg-blue-600 hover:bg-blue-700 text-white border-transparent' 
                                            : 'font-normal bg-gray-100 text-gray-700 border-gray-200'}
                                    >
                                        {user.cardStatus === 'Active' && <Check className="w-3 h-3 mr-1" />}
                                        {user.cardStatus}
                                    </Badge>
                                </TableCell>
                                <TableCell>{user.lastLogin ? format(new Date(user.lastLogin), "PP, p") : 'N/A'}</TableCell>
                                <TableCell className="text-center">
                                    <Button variant="outline" size="icon" className="w-9 h-9 border-gray-300">
                                        <Check className="w-4 h-4 text-gray-600"/>
                                    </Button>
                                </TableCell>
                                <TableCell className="text-center">
                                    <Button variant="outline" size="icon" className="w-9 h-9 border-gray-300">
                                        <Ban className="w-4 h-4 text-gray-600"/>
                                    </Button>
                                </TableCell>
                                <TableCell className="text-center">
                                     <Button variant="destructive" size="icon" className="w-9 h-9 bg-red-100 text-red-600 hover:bg-red-200">
                                        <UserX className="w-4 h-4"/>
                                    </Button>
                                </TableCell>
                                <TableCell className="text-center">
                                     <Button variant="destructive" size="icon" className="w-9 h-9">
                                        <Trash2 className="w-4 h-4"/>
                                    </Button>
                                </TableCell>
                            </TableRow>
                        ))
                    ) : (
                        <TableRow>
                            <TableCell colSpan={9} className="h-24 text-center">
                                No users found.
                            </TableCell>
                        </TableRow>
                    )}
                </TableBody>
            </Table>
        </div>
    );
}
