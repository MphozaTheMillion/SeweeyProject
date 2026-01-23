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
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Loader2, Search } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";

export function UserList() {
    const [users, setUsers] = useState<User[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState("");

    useEffect(() => {
        const fetchUsers = async () => {
            setIsLoading(true);
            const allUsers = await getAllUsers();
            setUsers(allUsers);
            setIsLoading(false);
        };
        fetchUsers();
    }, []);

    const filteredUsers = users.filter((user) => {
        const name = user.type === "student" ? user.name : user.fullName;
        const id = user.type === "student" ? user.studentNumber : (user.type === "administrator" || user.type === "technician") ? user.workId : user.id;
        const lowerCaseSearch = searchTerm.toLowerCase();
        return (
            name.toLowerCase().includes(lowerCaseSearch) ||
            id.toLowerCase().includes(lowerCaseSearch) ||
            user.email.toLowerCase().includes(lowerCaseSearch)
        );
    });
    
    const getInitials = (user: User) => {
        if (user.type === 'student') return user.initials;
        if (user.type === 'staff' || user.type === 'administrator' || user.type === 'technician') {
          return user.fullName.split(' ').map(n => n[0]).join('').toUpperCase();
        }
        return "U";
    }

    return (
        <Card>
            <CardHeader>
                <CardTitle>Registered Users</CardTitle>
                <CardDescription>Search and verify student and staff members.</CardDescription>
                <div className="relative pt-2">
                    <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input 
                        placeholder="Search by name, ID, or email..." 
                        className="pl-8" 
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
            </CardHeader>
            <CardContent>
                <div className="border rounded-md">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>User</TableHead>
                                <TableHead className="hidden md:table-cell">ID / Number</TableHead>
                                <TableHead>Email</TableHead>
                                <TableHead className="hidden sm:table-cell">Campus</TableHead>
                                <TableHead>Type</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {isLoading ? (
                                <TableRow>
                                    <TableCell colSpan={5} className="h-24 text-center">
                                        <Loader2 className="mx-auto h-6 w-6 animate-spin text-primary" />
                                    </TableCell>
                                </TableRow>
                            ) : filteredUsers.length > 0 ? (
                                filteredUsers.map((user) => (
                                    <TableRow key={user.id}>
                                        <TableCell>
                                            <div className="flex items-center gap-3">
                                                <Avatar>
                                                    <AvatarImage src={user.photoUrl} />
                                                    <AvatarFallback>{getInitials(user)}</AvatarFallback>
                                                </Avatar>
                                                <div className="font-medium">{user.type === 'student' ? user.name : user.fullName}</div>
                                            </div>
                                        </TableCell>
                                        <TableCell className="hidden md:table-cell">{user.type === 'student' ? user.studentNumber : (user.type === "administrator" || user.type === "technician") ? user.workId : user.id}</TableCell>
                                        <TableCell>{user.email}</TableCell>
                                        <TableCell className="hidden sm:table-cell">{user.campusName}</TableCell>
                                        <TableCell>
                                            <Badge variant={user.type === 'student' ? 'secondary' : 'default'}>{user.type}</Badge>
                                        </TableCell>
                                    </TableRow>
                                ))
                            ) : (
                                <TableRow>
                                    <TableCell colSpan={5} className="h-24 text-center">
                                        No users found.
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </div>
            </CardContent>
        </Card>
    );
}
