"use client"

import { cn } from "@/lib/utils"
import Link from "next/link"
import { CircleUser, CreditCard, DollarSign, FileText, Eye, Search, Users, ArrowRight, Menu, IndianRupee } from "lucide-react"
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
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { MainSidebar } from "@/components/main-sidebar"
import { SidebarInset } from "@/components/ui/sidebar"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

interface Order {
  ID: number
  OndcOrderID: string
  TransactionID: string
  ProviderID: string
  ProviderName: string
  Status: string
  LoanType: string
  Amount: number
  Currency: string
  QuoteID: string
  QuoteValue: number
  QuoteCurrency: string
  QuoteTTL: string
  UserName: string
  UserEmail: string
  UserPhone: string
  CreatedAt: string
  UpdatedAt: string
  ProviderJSON: any
  ItemsJSON: any[]
  QuoteBreakupJSON: any[]
  FulfillmentsJSON: any[]
  PaymentsJSON: any[]
  CancellationTermsJSON: any[]
  DocumentsJSON: any[]
  ProviderTagsJSON: any[]
}

interface ApiResponse {
  total: number
  page: number
  limit: number
  data: Order[]
}

interface StatsResponse {
  total_orders: number
  total_amount: number
  status_counts: {
    COMPLETED: number
    CONSENT_REQUIRED: number
    DISBURSED: number
    INITIATED: number
    UPDATED: number
    confirmed: number
  }
  loan_type_counts: {
    "": number
    "Personal Loan": number
  }
}

interface UserData {
  name: string
  email: string
  phone: string
  joinDate: string
}

export default function Dashboard() {
  const [orders, setOrders] = useState<Order[]>([])
  const [recentUsers, setRecentUsers] = useState<UserData[]>([])
  const [stats, setStats] = useState<StatsResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")

  useEffect(() => {
    fetchDashboardData()
  }, [])

  const fetchDashboardData = async () => {
    try {
      setLoading(true)
      
      // Fetch stats data
      const statsResponse = await fetch("https://buyer.vittavardhan.com/api/dashboard/stats")
      if (!statsResponse.ok) {
        throw new Error(`Failed to fetch stats: ${statsResponse.status}`)
      }
      const statsData: StatsResponse = await statsResponse.json()
      setStats(statsData)

      // Fetch recent orders data
      const ordersResponse = await fetch("https://buyer.vittavardhan.com/api/dashboard/recent-orders")
      if (!ordersResponse.ok) {
        throw new Error(`Failed to fetch orders: ${ordersResponse.status}`)
      }
      
      const apiResponse: ApiResponse = await ordersResponse.json()
      
      if (apiResponse && apiResponse.data && Array.isArray(apiResponse.data)) {
        // Clean up the orders data
        const cleanedOrders = apiResponse.data.map(order => ({
          ...order,
          UserName: order.UserName && order.UserName !== "undefined undefined" 
            ? order.UserName 
            : "Customer",
          UserEmail: order.UserEmail || "Not Provided",
          UserPhone: order.UserPhone || "Not Provided",
          LoanType: order.LoanType || "Personal Loan",
          Status: order.Status || "INITIATED",
          ProviderName: order.ProviderName || "ONDC Bank"
        }))
        
        setOrders(cleanedOrders)

        // Extract unique recent users from orders
        const uniqueUsers = cleanedOrders.reduce((acc: UserData[], order) => {
          const existingUser = acc.find(user => user.email === order.UserEmail)
          if (!existingUser && order.UserEmail && order.UserEmail !== "Not Provided") {
            acc.push({
              name: order.UserName,
              email: order.UserEmail,
              phone: order.UserPhone,
              joinDate: order.CreatedAt
            })
          }
          return acc
        }, [])

        // Sort by most recent and take first 5
        const sortedUsers = uniqueUsers
          .sort((a, b) => new Date(b.joinDate).getTime() - new Date(a.joinDate).getTime())
          .slice(0, 5)

        setRecentUsers(sortedUsers)
      }
    } catch (err) {
      console.error("Error fetching dashboard data:", err)
    } finally {
      setLoading(false)
    }
  }

  const formatCurrency = (amount: number, currency: string) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: currency,
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount)
  }

  const formatIndianCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount)
  }

  const formatDate = (dateString: string) => {
    try {
      return new Date(dateString).toLocaleDateString('en-IN', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      })
    } catch (error) {
      return "Invalid Date"
    }
  }

  const getStatusVariant = (status: string) => {
    if (!status) return 'outline'
    
    switch (status.toLowerCase()) {
      case 'initiated':
        return 'secondary'
      case 'disbursed':
        return 'default'
      case 'completed':
        return 'success'
      case 'confirmed':
      case 'approved':
        return 'default'
      case 'pending':
        return 'secondary'
      case 'rejected':
      case 'cancelled':
        return 'destructive'
      default:
        return 'outline'
    }
  }

  const getStatusBadge = (status: string) => {
    if (!status) return 'Unknown'
    
    switch (status.toLowerCase()) {
      case 'initiated':
        return 'Initiated'
      case 'disbursed':
        return 'Active'
      case 'completed':
        return 'Completed'
      case 'confirmed':
        return 'Confirmed'
      case 'approved':
        return 'Approved'
      case 'pending':
        return 'Pending'
      case 'rejected':
        return 'Rejected'
      case 'cancelled':
        return 'Cancelled'
      default:
        return status
    }
  }

  // Calculate dashboard stats from the API response
  const totalOrders = stats?.total_orders || 0
  const totalAmount = stats?.total_amount || 0
  const activeLoans = (stats?.status_counts.DISBURSED || 0) + (stats?.status_counts.confirmed || 0)
  const pendingApplications = stats?.status_counts.INITIATED || 0
  const completedLoans = stats?.status_counts.COMPLETED || 0

  // Get recent loan applications (last 5)
  const recentLoanApplications = orders
    .sort((a, b) => new Date(b.CreatedAt).getTime() - new Date(a.CreatedAt).getTime())
    .slice(0, 5)

  if (loading) {
    return (
      <div className="grid min-h-screen w-full md:grid-cols-[220px_1fr] lg:grid-cols-[280px_1fr]">
        <MainSidebar />
        <SidebarInset>
          <div className="flex items-center justify-center h-full">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900 mx-auto"></div>
              <p className="mt-4 text-lg">Loading dashboard...</p>
            </div>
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
            <div className="relative">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                type="search"
                placeholder="Search customers or loans..."
                className="w-full appearance-none bg-background pl-8 shadow-none md:w-2/3 lg:w-1/3"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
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
          <div className="grid gap-4 md:grid-cols-2 md:gap-8 lg:grid-cols-4">
            {/* Total Orders Card */}
            <Card x-chunk="dashboard-01-chunk-0" className="bg-primary text-primary-foreground">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Orders</CardTitle>
                <FileText className="h-4 w-4 text-primary-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{totalOrders}</div>
                <p className="text-xs text-primary-foreground/80">
                  {totalOrders > 0 ? `Total loan applications` : 'No orders yet'}
                </p>
              </CardContent>
            </Card>

            {/* Total Amount Card */}
            <Card x-chunk="dashboard-01-chunk-1" className="bg-primary text-primary-foreground">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Amount</CardTitle>
                <IndianRupee className="h-4 w-4 text-primary-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {formatIndianCurrency(totalAmount).replace('₹', '₹ ')}
                </div>
                <p className="text-xs text-primary-foreground/80">
                  {totalAmount > 0 ? 'Total loan value' : 'No amount processed'}
                </p>
              </CardContent>
            </Card>

            {/* Active Loans Card */}
            <Card x-chunk="dashboard-01-chunk-2" className="bg-primary text-primary-foreground">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Active Loans</CardTitle>
                <CreditCard className="h-4 w-4 text-primary-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{activeLoans}</div>
                <p className="text-xs text-primary-foreground/80">
                  {activeLoans > 0 ? 'Disbursed & Confirmed' : 'No active loans'}
                </p>
              </CardContent>
            </Card>

            {/* Completed Loans Card */}
            <Card x-chunk="dashboard-01-chunk-3" className="bg-primary text-primary-foreground">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Completed</CardTitle>
                <DollarSign className="h-4 w-4 text-primary-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{completedLoans}</div>
                <p className="text-xs text-primary-foreground/80">
                  {completedLoans > 0 ? 'Successfully completed' : 'No completed loans'}
                </p>
              </CardContent>
            </Card>
          </div>
          <div className="grid gap-4 md:gap-8 lg:grid-cols-2 xl:grid-cols-3">
            <Card className="xl:col-span-2" x-chunk="dashboard-01-chunk-4">
              <CardHeader className="flex flex-row items-center">
                <div className="grid gap-2">
                  <CardTitle>Recent Loan Applications</CardTitle>
                  <CardDescription>Latest {recentLoanApplications.length} loan applications from your platform.</CardDescription>
                </div>
                <Button asChild size="sm" className="ml-auto gap-1">
                  <Link href="/loans">
                    View All
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Applicant</TableHead>
                      <TableHead className="hidden xl:table-column">Amount</TableHead>
                      <TableHead className="hidden xl:table-column">Status</TableHead>
                      <TableHead className="hidden md:table-cell lg:hidden xl:table-column">Date</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {recentLoanApplications.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={5} className="text-center text-muted-foreground py-8">
                          No loan applications found
                        </TableCell>
                      </TableRow>
                    ) : (
                      recentLoanApplications.map((loan, index) => (
                        <TableRow key={loan.ID} className={index % 2 === 1 ? "bg-table-row-blue" : ""}>
                          <TableCell>
                            <div className="font-medium">{loan.UserName}</div>
                            <div className="hidden text-sm text-muted-foreground md:inline">{loan.UserEmail}</div>
                          </TableCell>
                          <TableCell className="hidden xl:table-column">
                            {formatCurrency(loan.Amount, loan.Currency)}
                          </TableCell>
                          <TableCell className="hidden xl:table-column">
                            <Badge
                              className="text-xs"
                              variant={getStatusVariant(loan.Status)}
                            >
                              {getStatusBadge(loan.Status)}
                            </Badge>
                          </TableCell>
                          <TableCell className="hidden md:table-cell lg:hidden xl:table-column">
                            {formatDate(loan.CreatedAt)}
                          </TableCell>
                          <TableCell className="text-right">
                            <Button asChild variant="ghost" size="icon">
                              <Link href={`/loans?view=${loan.ID}`}>
                                {loan.Status.toLowerCase() === 'initiated' ? (
                                  <FileText className="h-4 w-4" />
                                ) : (
                                  <Eye className="h-4 w-4" />
                                )}
                                <span className="sr-only">
                                  {loan.Status.toLowerCase() === 'initiated' ? "Review" : "View"}
                                </span>
                              </Link>
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
            <Card x-chunk="dashboard-01-chunk-5">
              <CardHeader>
                <CardTitle>Recent Users</CardTitle>
                <CardDescription>
                  {recentUsers.length > 0 
                    ? `Newly registered users (${recentUsers.length})` 
                    : 'No users found'
                  }
                </CardDescription>
              </CardHeader>
              <CardContent className="grid gap-8">
                {recentUsers.length === 0 ? (
                  <div className="text-center text-muted-foreground py-8">
                    No users found
                  </div>
                ) : (
                  recentUsers.map((user, index) => (
                    <div
                      key={index}
                      className={cn(
                        "flex items-center gap-4",
                        index % 2 === 1 ? "bg-table-row-blue p-2 rounded-md -mx-2" : "",
                      )}
                    >
                      <div className="grid gap-1">
                        <p className="text-sm font-medium leading-none">{user.name}</p>
                        <p className="text-sm text-muted-foreground">{user.email}</p>
                        <p className="text-xs text-muted-foreground">Joined {formatDate(user.joinDate)}</p>
                      </div>
                      <div className="ml-auto">
                        <Badge variant="outline" className="text-xs">
                          New
                        </Badge>
                      </div>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>
          </div>
        </main>
      </SidebarInset>
    </div>
  )
}