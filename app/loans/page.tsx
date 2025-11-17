"use client"

import Link from "next/link"
import { CircleUser, Search, Menu, FileText, Eye, IndianRupee, User, Phone, Mail, Calendar, Download, Banknote, Clock, Percent, Calculator } from "lucide-react"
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"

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

interface LoanDetails {
  interestRate: string
  term: string
  interestRateType: string
  applicationFee: string
  foreclosureFee: string
  delayPenalty: string
  annualPercentageRate: string
  repaymentFrequency: string
  numberOfInstallments: string
  installmentAmount: string
  tncLink: string
  kfsLink: string
}

export default function LoansPage() {
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null)

  useEffect(() => {
    fetchOrders()
  }, [])

  const fetchOrders = async () => {
    try {
      setLoading(true)
      const response = await fetch("https://buyer.vittavardhan.com/api/dashboard/recent-orders")
      
      if (!response.ok) {
        throw new Error(`Failed to fetch orders: ${response.status}`)
      }
      
      const apiResponse: ApiResponse = await response.json()
      
      if (apiResponse && apiResponse.data && Array.isArray(apiResponse.data)) {
        // Clean up the data to handle undefined values and "undefined undefined" usernames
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
      } else {
        console.error("Invalid API response structure:", apiResponse)
        setOrders([])
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to fetch orders")
      console.error("Error fetching orders:", err)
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

  const formatDate = (dateString: string) => {
    try {
      return new Date(dateString).toLocaleDateString('en-IN', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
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

  const extractLoanDetails = (itemsJSON: any[]): LoanDetails => {
    const defaultDetails: LoanDetails = {
      interestRate: 'N/A',
      term: 'N/A',
      interestRateType: 'N/A',
      applicationFee: 'N/A',
      foreclosureFee: 'N/A',
      delayPenalty: 'N/A',
      annualPercentageRate: 'N/A',
      repaymentFrequency: 'N/A',
      numberOfInstallments: 'N/A',
      installmentAmount: 'N/A',
      tncLink: '',
      kfsLink: ''
    }

    if (!itemsJSON || itemsJSON.length === 0) return defaultDetails

    const loanInfo = itemsJSON[0]?.tags?.find((tag: any) => tag.descriptor?.code === 'LOAN_INFO')
    if (!loanInfo?.list) return defaultDetails

    const details: LoanDetails = { ...defaultDetails }

    loanInfo.list.forEach((item: any) => {
      const code = item.descriptor?.code
      const value = item.value
      
      switch (code) {
        case 'INTEREST_RATE':
          details.interestRate = value || 'N/A'
          break
        case 'TERM':
          details.term = value || 'N/A'
          break
        case 'INTEREST_RATE_TYPE':
          details.interestRateType = value || 'N/A'
          break
        case 'APPLICATION_FEE':
          details.applicationFee = value || 'N/A'
          break
        case 'FORECLOSURE_FEE':
          details.foreclosureFee = value || 'N/A'
          break
        case 'DELAY_PENALTY_FEE':
          details.delayPenalty = value || 'N/A'
          break
        case 'ANNUAL_PERCENTAGE_RATE':
          details.annualPercentageRate = value || 'N/A'
          break
        case 'REPAYMENT_FREQUENCY':
          details.repaymentFrequency = value || 'N/A'
          break
        case 'NUMBER_OF_INSTALLMENTS_OF_REPAYMENT':
          details.numberOfInstallments = value || 'N/A'
          break
        case 'INSTALLMENT_AMOUNT':
          details.installmentAmount = value || 'N/A'
          break
        case 'TNC_LINK':
          details.tncLink = value || ''
          break
        case 'KFS_LINK':
          details.kfsLink = value || ''
          break
      }
    })

    return details
  }

  const getQuoteBreakup = (quoteBreakupJSON: any[]) => {
    if (!quoteBreakupJSON) return {}
    
    return quoteBreakupJSON.reduce((acc, item) => {
      acc[item.title] = item.price?.value || '0'
      return acc
    }, {} as Record<string, string>)
  }

  const getInstallments = (paymentsJSON: any[]) => {
    if (!paymentsJSON) return []
    
    return paymentsJSON.filter(payment => 
      payment && payment.id && !payment.id.includes('15c166fb-0c2e-4cb4-ae71-2409b64d7eca')
    )
  }

  const safeSearch = (value: string | undefined | null, searchTerm: string): boolean => {
    if (!value) return false
    return value.toString().toLowerCase().includes(searchTerm.toLowerCase())
  }

  const filteredOrders = orders.filter(order => {
    if (!order) return false
    
    return (
      safeSearch(order.UserName, searchTerm) ||
      safeSearch(order.UserPhone, searchTerm) ||
      safeSearch(order.ProviderName, searchTerm) ||
      safeSearch(order.Status, searchTerm) ||
      safeSearch(order.LoanType, searchTerm) ||
      safeSearch(order.OndcOrderID, searchTerm) ||
      safeSearch(order.TransactionID, searchTerm) ||
      safeSearch(order.UserEmail, searchTerm)
    )
  })

  if (loading) {
    return (
      <div className="grid min-h-screen w-full md:grid-cols-[220px_1fr] lg:grid-cols-[280px_1fr]">
        <MainSidebar />
        <SidebarInset>
          <div className="flex items-center justify-center h-full">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900 mx-auto"></div>
              <p className="mt-4 text-lg">Loading orders...</p>
            </div>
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
            <div className="text-center text-red-600">
              <p className="text-lg font-semibold">Error loading orders</p>
              <p className="mt-2">{error}</p>
              <Button onClick={fetchOrders} className="mt-4">
                Retry
              </Button>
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
                placeholder="Search by name, phone, provider, or status..."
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
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-lg font-semibold md:text-2xl">Loan Orders</h1>
              <p className="text-sm text-muted-foreground">
                Manage and track all loan applications
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="text-sm">
                Total: {orders.length}
              </Badge>
              <Button onClick={fetchOrders} variant="outline">
                Refresh
              </Button>
            </div>
          </div>

          {/* Stats Cards */}
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Orders</CardTitle>
                <FileText className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{orders.length}</div>
                <p className="text-xs text-muted-foreground">All loan applications</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Amount</CardTitle>
                <IndianRupee className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {formatCurrency(orders.reduce((sum, order) => sum + (order?.Amount || 0), 0), 'INR')}
                </div>
                <p className="text-xs text-muted-foreground">Combined loan value</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Active</CardTitle>
                <Badge variant="default" className="h-4 w-4 p-0">
                  ✓
                </Badge>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {orders.filter(order => 
                    order?.Status && ['INITIATED', 'DISBURSED'].includes(order.Status.toUpperCase())
                  ).length}
                </div>
                <p className="text-xs text-muted-foreground">Active applications</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Completed</CardTitle>
                <User className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {orders.filter(order => order?.Status?.toUpperCase() === 'COMPLETED').length}
                </div>
                <p className="text-xs text-muted-foreground">Finished loans</p>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Loan Orders</CardTitle>
              <CardDescription>
                Showing {filteredOrders.length} of {orders.length} loan orders from ONDC network
              </CardDescription>
            </CardHeader>
            <CardContent>
              {filteredOrders.length === 0 ? (
                <div className="text-center py-8">
                  <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-lg font-semibold">No orders found</p>
                  <p className="text-muted-foreground">
                    {searchTerm ? "Try adjusting your search terms" : "No loan orders available"}
                  </p>
                </div>
              ) : (
                <div className="rounded-md border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Order ID</TableHead>
                        <TableHead>Customer</TableHead>
                        <TableHead>Contact</TableHead>
                        <TableHead>Provider</TableHead>
                        <TableHead>Amount</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Created Date</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredOrders.map((order, index) => {
                        if (!order) return null
                        
                        const loanDetails = extractLoanDetails(order.ItemsJSON)
                        const quoteBreakup = getQuoteBreakup(order.QuoteBreakupJSON)
                        const installments = getInstallments(order.PaymentsJSON)
                        
                        return (
                          <TableRow key={order.ID} className={index % 2 === 1 ? "bg-muted/50" : ""}>
                            <TableCell className="font-medium">
                              <div className="flex flex-col">
                                <span className="font-semibold text-sm">
                                  {order.OndcOrderID ? `${order.OndcOrderID.slice(0, 8)}...` : 'N/A'}
                                </span>
                                <span className="text-xs text-muted-foreground">
                                  ID: {order.ID}
                                </span>
                              </div>
                            </TableCell>
                            <TableCell>
                              <div className="flex flex-col">
                                <span className="font-medium">{order.UserName}</span>
                                <span className="text-xs text-muted-foreground flex items-center gap-1">
                                  <Mail className="h-3 w-3" />
                                  {order.UserEmail}
                                </span>
                              </div>
                            </TableCell>
                            <TableCell>
                              <div className="flex items-center gap-1">
                                <Phone className="h-3 w-3" />
                                {order.UserPhone}
                              </div>
                            </TableCell>
                            <TableCell>
                              <div className="flex flex-col">
                                <span className="font-medium">{order.ProviderName}</span>
                                <span className="text-xs text-muted-foreground">
                                  {order.ProviderID ? `${order.ProviderID.slice(0, 8)}...` : 'N/A'}
                                </span>
                              </div>
                            </TableCell>
                            <TableCell>
                              <div className="flex flex-col">
                                <span className="font-semibold">
                                  {formatCurrency(order.Amount || 0, order.Currency || 'INR')}
                                </span>
                                <span className="text-xs text-muted-foreground">
                                  Net: {formatCurrency(parseInt(quoteBreakup.NET_DISBURSED_AMOUNT || '0'), order.Currency || 'INR')}
                                </span>
                              </div>
                            </TableCell>
                            <TableCell>
                              <Badge variant={getStatusVariant(order.Status)}>
                                {order.Status || 'UNKNOWN'}
                              </Badge>
                              {order.LoanType && order.LoanType !== "" && (
                                <div className="text-xs text-muted-foreground mt-1">
                                  {order.LoanType}
                                </div>
                              )}
                            </TableCell>
                            <TableCell>
                              <div className="flex items-center gap-1">
                                <Calendar className="h-3 w-3" />
                                {formatDate(order.CreatedAt)}
                              </div>
                            </TableCell>
                            <TableCell>
                              <Dialog>
                                <DialogTrigger asChild>
                                  <Button 
                                    variant="outline" 
                                    size="sm"
                                    onClick={() => setSelectedOrder(order)}
                                  >
                                    <Eye className="h-4 w-4 mr-1" />
                                    View
                                  </Button>
                                </DialogTrigger>
                                <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
                                  <DialogHeader>
                                    <DialogTitle>Loan Order Details</DialogTitle>
                                    <DialogDescription>
                                      Complete information for loan order {order.OndcOrderID || 'N/A'}
                                    </DialogDescription>
                                  </DialogHeader>
                                  
                                  <Tabs defaultValue="overview" className="w-full">
                                    <TabsList className="grid w-full grid-cols-4">
                                      <TabsTrigger value="overview">Overview</TabsTrigger>
                                      <TabsTrigger value="breakup">Cost Breakdown</TabsTrigger>
                                      <TabsTrigger value="installments">Repayment</TabsTrigger>
                                      <TabsTrigger value="documents">Documents</TabsTrigger>
                                    </TabsList>
                                    
                                    <TabsContent value="overview" className="space-y-4">
                                      {/* Overview content remains the same as previous version */}
                                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <Card>
                                          <CardHeader className="pb-3">
                                            <CardTitle className="text-sm flex items-center gap-2">
                                              <User className="h-4 w-4" />
                                              Customer Information
                                            </CardTitle>
                                          </CardHeader>
                                          <CardContent className="space-y-2">
                                            <div className="flex justify-between">
                                              <span className="text-sm text-muted-foreground">Name:</span>
                                              <span className="text-sm font-medium">{order.UserName}</span>
                                            </div>
                                            <div className="flex justify-between">
                                              <span className="text-sm text-muted-foreground">Email:</span>
                                              <span className="text-sm font-medium">{order.UserEmail}</span>
                                            </div>
                                            <div className="flex justify-between">
                                              <span className="text-sm text-muted-foreground">Phone:</span>
                                              <span className="text-sm font-medium">{order.UserPhone}</span>
                                            </div>
                                          </CardContent>
                                        </Card>

                                        <Card>
                                          <CardHeader className="pb-3">
                                            <CardTitle className="text-sm flex items-center gap-2">
                                              <Banknote className="h-4 w-4" />
                                              Loan Details
                                            </CardTitle>
                                          </CardHeader>
                                          <CardContent className="space-y-2">
                                            <div className="flex justify-between">
                                              <span className="text-sm text-muted-foreground">Interest Rate:</span>
                                              <span className="text-sm font-medium">{loanDetails.interestRate}</span>
                                            </div>
                                            <div className="flex justify-between">
                                              <span className="text-sm text-muted-foreground">Term:</span>
                                              <span className="text-sm font-medium">{loanDetails.term}</span>
                                            </div>
                                            <div className="flex justify-between">
                                              <span className="text-sm text-muted-foreground">Installments:</span>
                                              <span className="text-sm font-medium">{loanDetails.numberOfInstallments}</span>
                                            </div>
                                            <div className="flex justify-between">
                                              <span className="text-sm text-muted-foreground">APR:</span>
                                              <span className="text-sm font-medium">{loanDetails.annualPercentageRate}</span>
                                            </div>
                                          </CardContent>
                                        </Card>
                                      </div>

                                      <Card>
                                        <CardHeader className="pb-3">
                                          <CardTitle className="text-sm flex items-center gap-2">
                                            <Percent className="h-4 w-4" />
                                            Fees & Charges
                                          </CardTitle>
                                        </CardHeader>
                                        <CardContent>
                                          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
                                            <div>
                                              <div className="text-sm text-muted-foreground">Application Fee</div>
                                              <div className="font-semibold">{loanDetails.applicationFee}</div>
                                            </div>
                                            <div>
                                              <div className="text-sm text-muted-foreground">Foreclosure Fee</div>
                                              <div className="font-semibold">{loanDetails.foreclosureFee}</div>
                                            </div>
                                            <div>
                                              <div className="text-sm text-muted-foreground">Delay Penalty</div>
                                              <div className="font-semibold">{loanDetails.delayPenalty}</div>
                                            </div>
                                            <div>
                                              <div className="text-sm text-muted-foreground">Interest Type</div>
                                              <div className="font-semibold">{loanDetails.interestRateType}</div>
                                            </div>
                                          </div>
                                        </CardContent>
                                      </Card>
                                    </TabsContent>

                                    {/* Other tabs content remains the same */}
                                    <TabsContent value="breakup" className="space-y-4">
                                      <Card>
                                        <CardHeader className="pb-3">
                                          <CardTitle className="text-sm flex items-center gap-2">
                                            <Calculator className="h-4 w-4" />
                                            Cost Breakdown
                                          </CardTitle>
                                        </CardHeader>
                                        <CardContent>
                                          <Table>
                                            <TableHeader>
                                              <TableRow>
                                                <TableHead>Component</TableHead>
                                                <TableHead className="text-right">Amount (INR)</TableHead>
                                              </TableRow>
                                            </TableHeader>
                                            <TableBody>
                                              {order.QuoteBreakupJSON?.map((item, index) => (
                                                <TableRow key={index}>
                                                  <TableCell className="font-medium">
                                                    {item.title ? item.title.replace(/_/g, ' ') : 'Unknown'}
                                                  </TableCell>
                                                  <TableCell className="text-right">
                                                    {formatCurrency(parseInt(item.price?.value || '0'), item.price?.currency || 'INR')}
                                                  </TableCell>
                                                </TableRow>
                                              )) || (
                                                <TableRow>
                                                  <TableCell colSpan={2} className="text-center text-muted-foreground">
                                                    No cost breakdown available
                                                  </TableCell>
                                                </TableRow>
                                              )}
                                            </TableBody>
                                          </Table>
                                        </CardContent>
                                      </Card>
                                    </TabsContent>

                                    <TabsContent value="installments" className="space-y-4">
                                      <Card>
                                        <CardHeader className="pb-3">
                                          <CardTitle className="text-sm flex items-center gap-2">
                                            <Clock className="h-4 w-4" />
                                            Repayment Schedule
                                          </CardTitle>
                                          <CardDescription>
                                            {loanDetails.numberOfInstallments} installments of {formatCurrency(parseFloat(loanDetails.installmentAmount || '0'), 'INR')} each
                                          </CardDescription>
                                        </CardHeader>
                                        <CardContent>
                                          <Table>
                                            <TableHeader>
                                              <TableRow>
                                                <TableHead>Installment</TableHead>
                                                <TableHead>Due Date</TableHead>
                                                <TableHead className="text-right">Amount</TableHead>
                                                <TableHead>Status</TableHead>
                                              </TableRow>
                                            </TableHeader>
                                            <TableBody>
                                              {installments.length > 0 ? (
                                                installments.map((installment, index) => (
                                                  <TableRow key={installment.id}>
                                                    <TableCell className="font-medium">Installment {index + 1}</TableCell>
                                                    <TableCell>
                                                      {installment.time?.range?.start ? formatDate(installment.time.range.start) : 'N/A'}
                                                    </TableCell>
                                                    <TableCell className="text-right">
                                                      {formatCurrency(parseFloat(installment.params?.amount || '0'), installment.params?.currency || 'INR')}
                                                    </TableCell>
                                                    <TableCell>
                                                      <Badge variant="outline">
                                                        {installment.status || 'NOT-PAID'}
                                                      </Badge>
                                                    </TableCell>
                                                  </TableRow>
                                                ))
                                              ) : (
                                                <TableRow>
                                                  <TableCell colSpan={4} className="text-center text-muted-foreground">
                                                    No repayment schedule available
                                                  </TableCell>
                                                </TableRow>
                                              )}
                                            </TableBody>
                                          </Table>
                                        </CardContent>
                                      </Card>
                                    </TabsContent>

                                    <TabsContent value="documents" className="space-y-4">
                                      <Card>
                                        <CardHeader className="pb-3">
                                          <CardTitle className="text-sm flex items-center gap-2">
                                            <FileText className="h-4 w-4" />
                                            Documents
                                          </CardTitle>
                                        </CardHeader>
                                        <CardContent className="space-y-3">
                                          {order.DocumentsJSON?.map((doc, index) => (
                                            <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                                              <div className="flex items-center gap-3">
                                                <FileText className="h-5 w-5 text-muted-foreground" />
                                                <div>
                                                  <div className="font-medium">{doc.descriptor?.name || 'Document'}</div>
                                                  <div className="text-sm text-muted-foreground">
                                                    {doc.descriptor?.short_desc || 'Download document'}
                                                  </div>
                                                </div>
                                              </div>
                                              <Button asChild variant="outline" size="sm">
                                                <a href={doc.url} target="_blank" rel="noopener noreferrer">
                                                  <Download className="h-4 w-4 mr-1" />
                                                  Download
                                                </a>
                                              </Button>
                                            </div>
                                          )) || (
                                            <div className="text-center text-muted-foreground py-4">
                                              No documents available
                                            </div>
                                          )}
                                          
                                          {loanDetails.tncLink && (
                                            <div className="flex items-center justify-between p-3 border rounded-lg">
                                              <div className="flex items-center gap-3">
                                                <FileText className="h-5 w-5 text-muted-foreground" />
                                                <div>
                                                  <div className="font-medium">Terms & Conditions</div>
                                                  <div className="text-sm text-muted-foreground">
                                                    Loan terms and conditions document
                                                  </div>
                                                </div>
                                              </div>
                                              <Button asChild variant="outline" size="sm">
                                                <a href={loanDetails.tncLink} target="_blank" rel="noopener noreferrer">
                                                  <Download className="h-4 w-4 mr-1" />
                                                  View
                                                </a>
                                              </Button>
                                            </div>
                                          )}

                                          {loanDetails.kfsLink && (
                                            <div className="flex items-center justify-between p-3 border rounded-lg">
                                              <div className="flex items-center gap-3">
                                                <FileText className="h-5 w-5 text-muted-foreground" />
                                                <div>
                                                  <div className="font-medium">Key Facts Statement</div>
                                                  <div className="text-sm text-muted-foreground">
                                                    Important loan facts and figures
                                                  </div>
                                                </div>
                                              </div>
                                              <Button asChild variant="outline" size="sm">
                                                <a href={loanDetails.kfsLink} target="_blank" rel="noopener noreferrer">
                                                  <Download className="h-4 w-4 mr-1" />
                                                  View
                                                </a>
                                              </Button>
                                            </div>
                                          )}
                                        </CardContent>
                                      </Card>
                                    </TabsContent>
                                  </Tabs>
                                </DialogContent>
                              </Dialog>
                            </TableCell>
                          </TableRow>
                        )
                      })}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>
        </main>
      </SidebarInset>
    </div>
  )
}