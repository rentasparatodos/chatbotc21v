
'use client';

import { useEffect, useState } from 'react';
import { collection, getDocs, Timestamp } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { useAuth } from '@/hooks/use-auth';
import { useRouter } from 'next/navigation';
import { type AppUser } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Download, Users } from 'lucide-react';
import { format } from 'date-fns';

export default function AdminDashboardPage() {
  const { user, isAdmin, loading } = useAuth();
  const router = useRouter();
  const [users, setUsers] = useState<AppUser[]>([]);
  const [isDataLoading, setIsDataLoading] = useState(true);

  useEffect(() => {
    if (loading) return; // Don't do anything while loading

    if (!isAdmin) {
      router.push('/');
      return;
    }

    const fetchUsers = async () => {
      setIsDataLoading(true);
      try {
        const usersCollection = collection(db, 'users');
        const usersSnapshot = await getDocs(usersCollection);
        const usersList = usersSnapshot.docs.map(doc => ({ uid: doc.id, ...doc.data() } as AppUser));
        setUsers(usersList);
      } catch (error) {
        console.error("Error fetching users: ", error);
      } finally {
        setIsDataLoading(false);
      }
    };

    fetchUsers();

  }, [isAdmin, loading, router]);


  const downloadCSV = () => {
    const headers = ['UID', 'Email', 'Role', 'Creation Date'];
    const rows = users.map(u => [
      u.uid,
      u.email,
      u.role,
      u.createdAt instanceof Timestamp ? u.createdAt.toDate().toISOString() : u.createdAt.toString()
    ]);

    let csvContent = "data:text/csv;charset=utf-8," 
      + headers.join(",") + "\n" 
      + rows.map(e => e.join(",")).join("\n");

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "c21_users_export.csv");
    document.body.appendChild(link); 
    link.click();
    document.body.removeChild(link);
  };
  
  if (loading || !isAdmin) {
    return null; // or a loading spinner
  }

  return (
    <div className="flex min-h-screen w-full flex-col bg-muted/40">
      <div className="flex flex-col sm:gap-4 sm:py-4 sm:pl-14">
        <main className="grid flex-1 items-start gap-4 p-4 sm:px-6 sm:py-0 md:gap-8">
          <div className="space-y-4">
             <h1 className="text-2xl font-bold tracking-tight">Dashboard de Administrador</h1>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-2">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">
                    Total de Usuarios
                  </CardTitle>
                  <Users className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{isDataLoading ? '...' : users.length}</div>
                  <p className="text-xs text-muted-foreground">
                    Usuarios registrados en la plataforma.
                  </p>
                </CardContent>
              </Card>
            </div>
            
            <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                    <div>
                        <CardTitle>Usuarios Registrados</CardTitle>
                        <p className="text-sm text-muted-foreground mt-1">Lista de todos los usuarios.</p>
                    </div>
                    <Button size="sm" onClick={downloadCSV} disabled={users.length === 0}>
                        <Download className="mr-2 h-4 w-4" />
                        Exportar CSV
                    </Button>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                            <TableHead>Email</TableHead>
                            <TableHead>Rol</TableHead>
                            <TableHead>Fecha de Registro</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {isDataLoading ? (
                                <TableRow>
                                    <TableCell colSpan={3} className="text-center">Cargando datos...</TableCell>
                                </TableRow>
                            ) : users.length > 0 ? (
                                users.map(u => (
                                    <TableRow key={u.uid}>
                                        <TableCell className="font-medium">{u.email}</TableCell>
                                        <TableCell>
                                            <span className={`px-2 py-1 text-xs rounded-full ${u.role === 'admin' ? 'bg-primary/20 text-primary' : 'bg-muted text-muted-foreground'}`}>
                                                {u.role}
                                            </span>
                                        </TableCell>
                                        <TableCell>{u.createdAt instanceof Timestamp ? format(u.createdAt.toDate(), 'dd/MM/yyyy HH:mm') : 'Fecha inválida'}</TableCell>
                                    </TableRow>
                                ))
                            ) : (
                                <TableRow>
                                    <TableCell colSpan={3} className="text-center">No se encontraron usuarios.</TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
          </div>
        </main>
      </div>
    </div>
  );
}
