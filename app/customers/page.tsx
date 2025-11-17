"use client"
import Link from "next/link"
import { CircleUser, Search, Menu, Eye } from "lucide-react"
import { useEffect, useState } from "react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import { SidebarTrigger } from "@/components/ui/sidebar"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { MainSidebar } from "@/components/main-sidebar"
import { SidebarInset } from "@/components/ui/sidebar"

interface Customer {
  id: number
  OndcOrderID: string
  TransactionID: string
  ProviderName: string
  Status: string
  UserName: string
  UserEmail: string
  UserPhone: string
  Amount: number
  Currency: string
  CreatedAt: string
}

export default function CustomersPage() {
  const [customers, setCustomers] = useState<Customer[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchCustomers = async () => {
      try {
        setLoading(true)
        const response = await fetch('https://buyer.vittavardhan.com/order/transaction/a9aaecca-10b7-4d19-b640-b047a7c62196')
        
        if (!response.ok) {
          throw new Error(`Failed to fetch data: ${response.status}`)
        }
        
        const data = await response.json()
        
        // Transform the API data to match our table structure
        const transformedCustomers: Customer[] = [{
          id: data.ID || 1,
          OndcOrderID: data.OndcOrderID || "N/A",
          TransactionID: data.TransactionID || "N/A",
          ProviderName: data.ProviderName || "Unknown Provider",
          Status: data.Status || "Unknown",
          UserName: data.UserName || "Unknown User",
          UserEmail: data.UserEmail || "No email",
          UserPhone: data.UserPhone || "No phone",
          Amount: data.Amount || 0,
          Currency: data.Currency || "INR",
          CreatedAt: data.CreatedAt || new Date().toISOString()
        }]
        
        setCustomers(transformedCustomers)
      } catch (err) {
        setError(err instanceof Error ? err.message : 'An error occurred')
        console.error('Error fetching customers:', err)
      } finally {
        setLoading(false)
      }
    }

    fetchCustomers()
  }, [])

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    })
  }

  const formatCurrency = (amount: number, currency: string) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: currency,
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount)
  }

  const getStatusVariant = (status: string) => {
    const statusMap: { [key: string]: "approved" | "rejected" | "default" } = {
      'confirmed': 'approved',
      'active': 'approved',
      'completed': 'approved',
      'cancelled': 'rejected',
      'rejected': 'rejected',
      'failed': 'rejected'
    }
    return statusMap[status.toLowerCase()] || 'default'
  }

  if (loading) {
    return (
      <div className="grid min-h-screen w-full md:grid-cols-[220px_1fr] lg:grid-cols-[280px_1fr]">
        <MainSidebar />
        <SidebarInset>
          <div className="flex items-center justify-center h-full">
            <div className="text-lg">Loading customers...</div>
          </div>
        </SidebarInset>
      </div>
    )
  }

  if (error) {
    return (
      <div className="grid min-h-screen w-full md:grid-cols-[220px_1fr] lg:grid-cols-[280px_1fr]">
        <MainSidebar />
        <SidebarInset>
          <div className="flex items-center justify-center h-full">
            <div className="text-lg text-red-500">Error: {error}</div>
          </div>
        </SidebarInset>
      </div>
    )
  }

  return (
    <div className="grid min-h-screen w-full md:grid-cols-[220px_1fr] lg:grid-cols-[280px_1fr]">
      <MainSidebar />
      <SidebarInset>
        <header className="flex h-14 items-center gap-4 border-b bg-muted/40 px-4 lg:h-[60px] lg:px-6">
          <SidebarTrigger className="shrink-0 md:hidden bg-transparent">
            <Menu className="h-5 w-5" />
            <span className="sr-only">Toggle navigation menu</span>
          </SidebarTrigger>
          <div className="w-full flex-1">
            <form>
              <div className="relative">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  type="search"
                  placeholder="Search customers..."
                  className="w-full appearance-none bg-background pl-8 shadow-none md:w-2/3 lg:w-1/3"
                />
              </div>
            </form>
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="secondary" size="icon" className="rounded-full">
                <CircleUser className="h-5 w-5" />
                <span className="sr-only">Toggle user menu</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>My Account</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem asChild>
                <Link href="/profile">Profile</Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link href="/settings">Settings</Link>
              </DropdownMenuItem>
              <DropdownMenuItem>Support</DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem>Logout</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </header>
        <main className="flex flex-1 flex-col gap-4 p-4 lg:gap-6 lg:p-6">
          <div className="flex items-center">
            <h1 className="text-lg font-semibold md:text-2xl">Customers</h1>
          </div>
          <Card>
            <CardHeader>
              <CardTitle>All Customers</CardTitle>
              <CardDescription>Manage your loan app users.</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Phone</TableHead>
                    <TableHead>Provider</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Created Date</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {customers.map((customer, index) => (
                    <TableRow key={customer.id} className={index % 2 === 1 ? "bg-table-row-blue" : ""}>
                      <TableCell className="font-medium">{customer.UserName}</TableCell>
                      <TableCell>{customer.UserEmail}</TableCell>
                      <TableCell>{customer.UserPhone}</TableCell>
                      <TableCell>{customer.ProviderName}</TableCell>
                      <TableCell>{formatCurrency(customer.Amount, customer.Currency)}</TableCell>
                      <TableCell>
                        <Badge variant={getStatusVariant(customer.Status)}>
                          {customer.Status.charAt(0).toUpperCase() + customer.Status.slice(1)}
                        </Badge>
                      </TableCell>
                      <TableCell>{formatDate(customer.CreatedAt)}</TableCell>
                      <TableCell className="text-right">
                        <Button variant="ghost" size="icon">
                          <Eye className="h-4 w-4" />
                          <span className="sr-only">View Details</span>
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              {customers.length === 0 && (
                <div className="text-center py-8 text-muted-foreground">
                  No customers found
                </div>
              )}
            </CardContent>
          </Card>
        </main>
      </SidebarInset>
    </div>
  )
}