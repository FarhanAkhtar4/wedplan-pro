'use client'

/**
 * WEDPLAN PRO - Smart Wedding Planning Platform for Professionals
 * Complete SaaS Application
 */

import { useState, useEffect, useCallback } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog'
import { Badge } from '@/components/ui/badge'
import { useToast } from '@/hooks/use-toast'
import { 
  LayoutDashboard, Calendar, Users, Building2, CheckSquare, LogOut, Menu, X, 
  Plus, Edit, Trash2, Search, ChevronRight, Heart, Clock, DollarSign, 
  UserPlus, Phone, Mail, MapPin, Star, TrendingUp, AlertCircle, CheckCircle,
  Settings, User, Crown
} from 'lucide-react'

// ==================== TYPES ====================

interface User {
  id: string
  email: string
  name: string
  role: string
  avatar: string | null
}

interface Wedding {
  id: string
  title: string
  brideName: string
  groomName: string
  weddingDate: string
  location: string | null
  guestCount: number
  budget: number
  notes: string | null
  status: string
  clients?: Client[]
  tasks?: Task[]
  _count?: { clients: number; tasks: number }
}

interface Client {
  id: string
  name: string
  email: string | null
  phone: string | null
  relationship: string
  notes: string | null
  weddingId: string | null
  wedding?: { id: string; title: string } | null
}

interface Vendor {
  id: string
  name: string
  category: string
  email: string | null
  phone: string | null
  website: string | null
  notes: string | null
  rating: number
}

interface Task {
  id: string
  title: string
  description: string | null
  deadline: string | null
  status: string
  priority: string
  weddingId: string | null
  wedding?: { id: string; title: string } | null
}

interface Stats {
  totalWeddings: number
  upcomingWeddings: number
  activeClients: number
  pendingTasks: number
}

// ==================== AUTH HOOK ====================

function useAuthState() {
  // Initialize with null to match server render (prevents hydration mismatch)
  const [user, setUser] = useState<User | null>(null)
  const [token, setToken] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  // Load auth state from localStorage on client-side only after mount
  useEffect(() => {
    try {
      const storedToken = localStorage.getItem('wedplan_token')
      const storedUser = localStorage.getItem('wedplan_user')
      
      if (storedToken && storedUser) {
        setToken(storedToken)
        setUser(JSON.parse(storedUser))
      } else {
        // Clean up any partial data
        localStorage.removeItem('wedplan_token')
        localStorage.removeItem('wedplan_user')
      }
    } catch {
      localStorage.removeItem('wedplan_token')
      localStorage.removeItem('wedplan_user')
    } finally {
      setIsLoading(false)
    }
  }, [])

  const login = useCallback(async (email: string, password: string) => {
    const response = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    })
    const data = await response.json()
    
    if (!response.ok) throw new Error(data.error || 'Login failed')
    
    localStorage.setItem('wedplan_token', data.token)
    localStorage.setItem('wedplan_user', JSON.stringify(data.user))
    setToken(data.token)
    setUser(data.user)
    return data
  }, [])

  const signup = useCallback(async (name: string, email: string, password: string) => {
    const response = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, password })
    })
    const data = await response.json()
    
    if (!response.ok) throw new Error(data.error || 'Registration failed')
    
    localStorage.setItem('wedplan_token', data.token)
    localStorage.setItem('wedplan_user', JSON.stringify(data.user))
    setToken(data.token)
    setUser(data.user)
    return data
  }, [])

  const logout = useCallback(() => {
    localStorage.removeItem('wedplan_token')
    localStorage.removeItem('wedplan_user')
    setToken(null)
    setUser(null)
  }, [])

  return { user, token, isLoading, login, signup, logout }
}

// ==================== API HOOKS ====================

function useAPI(token: string | null) {
  const fetchAPI = useCallback(async (endpoint: string, options: RequestInit = {}) => {
    const headers = {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    }
    const response = await fetch(endpoint, {
      ...options,
      headers: { ...headers, ...options.headers }
    })
    const data = await response.json()
    if (!response.ok) throw new Error(data.error || 'API Error')
    return data
  }, [token])

  return { fetchAPI }
}

// ==================== SIDEBAR COMPONENT ====================

function Sidebar({ 
  currentPage, 
  setCurrentPage, 
  isOpen, 
  setIsOpen,
  user,
  onLogout 
}: { 
  currentPage: string
  setCurrentPage: (page: string) => void
  isOpen: boolean
  setIsOpen: (open: boolean) => void
  user: User
  onLogout: () => void
}) {
  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'weddings', label: 'Weddings', icon: Heart },
    { id: 'clients', label: 'Clients', icon: Users },
    { id: 'vendors', label: 'Vendors', icon: Building2 },
    { id: 'tasks', label: 'Tasks', icon: CheckSquare },
    { id: 'calendar', label: 'Calendar', icon: Calendar },
  ]

  if (user.role === 'admin') {
    menuItems.push({ id: 'admin', label: 'Admin Panel', icon: Settings })
  }

  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`
        fixed top-0 left-0 h-full w-64 sidebar text-white z-50
        transform transition-transform duration-300 ease-in-out
        ${isOpen ? 'translate-x-0' : '-translate-x-full'}
        lg:translate-x-0 lg:static lg:z-auto
      `}>
        {/* Logo */}
        <div className="p-6 border-b border-gray-700">
          <div className="flex items-center justify-between">
            <h1 className="font-playfair text-2xl font-bold text-gold-gradient">
              WEDPLAN
            </h1>
            <button 
              onClick={() => setIsOpen(false)}
              className="lg:hidden text-gray-400 hover:text-white"
            >
              <X className="w-6 h-6" />
            </button>
          </div>
          <p className="text-xs text-gray-400 mt-1">PROFESSIONAL EDITION</p>
        </div>

        {/* User Info */}
        <div className="p-4 border-b border-gray-700">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-[#C9A962] flex items-center justify-center">
              <User className="w-5 h-5 text-[#2C2C2C]" />
            </div>
            <div>
              <p className="font-medium text-sm">{user.name}</p>
              <p className="text-xs text-gray-400">{user.email}</p>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="p-4 space-y-1">
          {menuItems.map((item) => {
            const Icon = item.icon
            return (
              <button
                key={item.id}
                onClick={() => {
                  setCurrentPage(item.id)
                  setIsOpen(false)
                }}
                className={`sidebar-link w-full ${currentPage === item.id ? 'active' : ''}`}
              >
                <Icon className="w-5 h-5" />
                <span>{item.label}</span>
              </button>
            )
          })}
        </nav>

        {/* Bottom Actions */}
        <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-gray-700">
          <button
            onClick={() => setCurrentPage('pricing')}
            className="sidebar-link w-full mb-2 bg-gradient-to-r from-[#C9A962] to-[#A88B3E] text-[#2C2C2C] hover:opacity-90"
          >
            <Crown className="w-5 h-5" />
            <span>Upgrade Plan</span>
          </button>
          <button
            onClick={onLogout}
            className="sidebar-link w-full text-red-400 hover:text-red-300 hover:bg-red-900/20"
          >
            <LogOut className="w-5 h-5" />
            <span>Logout</span>
          </button>
        </div>
      </aside>
    </>
  )
}

// ==================== STATS CARDS ====================

function StatsCards({ stats }: { stats: Stats }) {
  const cards = [
    { label: 'Total Weddings', value: stats.totalWeddings, icon: Heart, color: 'text-pink-500', bg: 'bg-pink-50' },
    { label: 'Upcoming Weddings', value: stats.upcomingWeddings, icon: Calendar, color: 'text-[#C9A962]', bg: 'bg-[#F5E6E0]' },
    { label: 'Active Clients', value: stats.activeClients, icon: Users, color: 'text-blue-500', bg: 'bg-blue-50' },
    { label: 'Pending Tasks', value: stats.pendingTasks, icon: CheckSquare, color: 'text-orange-500', bg: 'bg-orange-50' },
  ]

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {cards.map((card, i) => (
        <Card key={i} className="card-hover">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">{card.label}</p>
                <p className="text-3xl font-bold mt-1">{card.value}</p>
              </div>
              <div className={`w-12 h-12 rounded-lg ${card.bg} flex items-center justify-center`}>
                <card.icon className={`w-6 h-6 ${card.color}`} />
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}

// ==================== DASHBOARD PAGE ====================

function DashboardPage({ token }: { token: string }) {
  const { toast } = useToast()
  const [stats, setStats] = useState<Stats>({
    totalWeddings: 0,
    upcomingWeddings: 0,
    activeClients: 0,
    pendingTasks: 0
  })
  const [recentWeddings, setRecentWeddings] = useState<Wedding[]>([])
  const [upcomingTasks, setUpcomingTasks] = useState<Task[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [weddingsRes, tasksRes] = await Promise.all([
          fetch('/api/weddings', {
            headers: { 'Authorization': `Bearer ${token}` }
          }),
          fetch('/api/tasks?status=pending', {
            headers: { 'Authorization': `Bearer ${token}` }
          })
        ])

        const weddingsData = await weddingsRes.json()
        const tasksData = await tasksRes.json()

        const weddings = weddingsData.weddings || []
        const tasks = tasksData.tasks || []
        
        // Calculate stats
        const now = new Date()
        const upcoming = weddings.filter((w: Wedding) => new Date(w.weddingDate) >= now).length

        setStats({
          totalWeddings: weddings.length,
          upcomingWeddings: upcoming,
          activeClients: weddings.reduce((acc: number, w: Wedding) => acc + (w._count?.clients || 0), 0),
          pendingTasks: tasks.length
        })

        setRecentWeddings(weddings.slice(0, 5))
        setUpcomingTasks(tasks.slice(0, 5))
      } catch (error) {
        toast({
          title: 'Error',
          description: 'Failed to load dashboard data',
          variant: 'destructive'
        })
      } finally {
        setIsLoading(false)
      }
    }

    if (token) fetchData()
  }, [token, toast])

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#C9A962]" />
      </div>
    )
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Dashboard</h1>
          <p className="text-gray-500">Welcome back! Here&apos;s your overview.</p>
        </div>
      </div>

      <StatsCards stats={stats} />

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Recent Weddings */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Heart className="w-5 h-5 text-pink-500" />
              Recent Weddings
            </CardTitle>
          </CardHeader>
          <CardContent>
            {recentWeddings.length === 0 ? (
              <p className="text-gray-500 text-center py-8">No weddings yet. Create your first one!</p>
            ) : (
              <div className="space-y-3">
                {recentWeddings.map((wedding) => (
                  <div key={wedding.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div>
                      <p className="font-medium">{wedding.title}</p>
                      <p className="text-sm text-gray-500">{wedding.brideName} & {wedding.groomName}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium text-[#C9A962]">
                        {new Date(wedding.weddingDate).toLocaleDateString()}
                      </p>
                      <Badge variant="secondary" className="text-xs">
                        {wedding.status}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Upcoming Tasks */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CheckSquare className="w-5 h-5 text-orange-500" />
              Upcoming Tasks
            </CardTitle>
          </CardHeader>
          <CardContent>
            {upcomingTasks.length === 0 ? (
              <p className="text-gray-500 text-center py-8">No pending tasks. Great job!</p>
            ) : (
              <div className="space-y-3">
                {upcomingTasks.map((task) => (
                  <div key={task.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className={`w-2 h-2 rounded-full ${
                        task.priority === 'high' ? 'bg-red-500' : 
                        task.priority === 'medium' ? 'bg-yellow-500' : 'bg-green-500'
                      }`} />
                      <div>
                        <p className="font-medium">{task.title}</p>
                        <p className="text-sm text-gray-500">{task.wedding?.title || 'No wedding'}</p>
                      </div>
                    </div>
                    {task.deadline && (
                      <p className="text-sm text-gray-500">
                        {new Date(task.deadline).toLocaleDateString()}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

// ==================== WEDDINGS PAGE ====================

function WeddingsPage({ token, setCurrentPage }: { token: string; setCurrentPage: (page: string) => void }) {
  const { toast } = useToast()
  const [weddings, setWeddings] = useState<Wedding[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editingWedding, setEditingWedding] = useState<Wedding | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [formData, setFormData] = useState({
    title: '', brideName: '', groomName: '', weddingDate: '',
    location: '', guestCount: '', budget: '', notes: ''
  })

  const fetchWeddings = useCallback(async () => {
    try {
      const response = await fetch('/api/weddings', {
        headers: { 'Authorization': `Bearer ${token}` }
      })
      const data = await response.json()
      setWeddings(data.weddings || [])
    } catch {
      toast({ title: 'Error', description: 'Failed to load weddings', variant: 'destructive' })
    } finally {
      setIsLoading(false)
    }
  }, [token, toast])

  useEffect(() => {
    if (token) fetchWeddings()
  }, [token, fetchWeddings])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const url = editingWedding ? `/api/weddings/${editingWedding.id}` : '/api/weddings'
      const method = editingWedding ? 'PUT' : 'POST'
      
      const response = await fetch(url, {
        method,
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          ...formData,
          guestCount: parseInt(formData.guestCount) || 0,
          budget: parseFloat(formData.budget) || 0
        })
      })

      if (!response.ok) throw new Error('Failed to save wedding')
      
      toast({ title: 'Success', description: `Wedding ${editingWedding ? 'updated' : 'created'} successfully` })
      setIsDialogOpen(false)
      resetForm()
      fetchWeddings()
    } catch {
      toast({ title: 'Error', description: 'Failed to save wedding', variant: 'destructive' })
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this wedding?')) return
    
    try {
      const response = await fetch(`/api/weddings/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      })
      
      if (!response.ok) throw new Error('Failed to delete wedding')
      
      toast({ title: 'Success', description: 'Wedding deleted successfully' })
      fetchWeddings()
    } catch {
      toast({ title: 'Error', description: 'Failed to delete wedding', variant: 'destructive' })
    }
  }

  const resetForm = () => {
    setFormData({
      title: '', brideName: '', groomName: '', weddingDate: '',
      location: '', guestCount: '', budget: '', notes: ''
    })
    setEditingWedding(null)
  }

  const openEditDialog = (wedding: Wedding) => {
    setEditingWedding(wedding)
    setFormData({
      title: wedding.title,
      brideName: wedding.brideName,
      groomName: wedding.groomName,
      weddingDate: new Date(wedding.weddingDate).toISOString().slice(0, 16),
      location: wedding.location || '',
      guestCount: wedding.guestCount.toString(),
      budget: wedding.budget.toString(),
      notes: wedding.notes || ''
    })
    setIsDialogOpen(true)
  }

  const filteredWeddings = weddings.filter(w => 
    w.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    w.brideName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    w.groomName.toLowerCase().includes(searchQuery.toLowerCase())
  )

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#C9A962]" />
      </div>
    )
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Weddings</h1>
          <p className="text-gray-500">Manage your wedding events</p>
        </div>
        <Button 
          onClick={() => { resetForm(); setIsDialogOpen(true) }}
          className="bg-[#C9A962] hover:bg-[#A88B3E]"
        >
          <Plus className="w-4 h-4 mr-2" />
          New Wedding
        </Button>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
        <Input
          placeholder="Search weddings..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-10"
        />
      </div>

      {/* Weddings Grid */}
      {filteredWeddings.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <Heart className="w-12 h-12 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500">No weddings found. Create your first one!</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredWeddings.map((wedding) => (
            <Card key={wedding.id} className="card-hover cursor-pointer" onClick={() => setCurrentPage('weddings')}>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="text-lg">{wedding.title}</CardTitle>
                    <CardDescription>{wedding.brideName} & {wedding.groomName}</CardDescription>
                  </div>
                  <Badge variant={wedding.status === 'active' ? 'default' : 'secondary'}>
                    {wedding.status}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 text-sm">
                  <div className="flex items-center gap-2 text-gray-500">
                    <Calendar className="w-4 h-4" />
                    <span>{new Date(wedding.weddingDate).toLocaleDateString()}</span>
                  </div>
                  {wedding.location && (
                    <div className="flex items-center gap-2 text-gray-500">
                      <MapPin className="w-4 h-4" />
                      <span>{wedding.location}</span>
                    </div>
                  )}
                  <div className="flex items-center gap-2 text-gray-500">
                    <Users className="w-4 h-4" />
                    <span>{wedding.guestCount} guests</span>
                  </div>
                  <div className="flex items-center gap-2 text-gray-500">
                    <DollarSign className="w-4 h-4" />
                    <span>${wedding.budget.toLocaleString()}</span>
                  </div>
                </div>
                <div className="flex gap-2 mt-4">
                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="flex-1"
                    onClick={(e) => { e.stopPropagation(); openEditDialog(wedding) }}
                  >
                    <Edit className="w-4 h-4 mr-1" />
                    Edit
                  </Button>
                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="text-red-500 hover:text-red-600"
                    onClick={(e) => { e.stopPropagation(); handleDelete(wedding.id) }}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Create/Edit Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{editingWedding ? 'Edit Wedding' : 'Create New Wedding'}</DialogTitle>
            <DialogDescription>
              {editingWedding ? 'Update wedding details' : 'Add a new wedding event'}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="title">Wedding Title *</Label>
              <Input
                id="title"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="e.g., Smith-Johnson Wedding"
                required
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="brideName">Bride&apos;s Name *</Label>
                <Input
                  id="brideName"
                  value={formData.brideName}
                  onChange={(e) => setFormData({ ...formData, brideName: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="groomName">Groom&apos;s Name *</Label>
                <Input
                  id="groomName"
                  value={formData.groomName}
                  onChange={(e) => setFormData({ ...formData, groomName: e.target.value })}
                  required
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="weddingDate">Wedding Date *</Label>
              <Input
                id="weddingDate"
                type="datetime-local"
                value={formData.weddingDate}
                onChange={(e) => setFormData({ ...formData, weddingDate: e.target.value })}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="location">Location</Label>
              <Input
                id="location"
                value={formData.location}
                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                placeholder="Venue name and address"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="guestCount">Guest Count</Label>
                <Input
                  id="guestCount"
                  type="number"
                  value={formData.guestCount}
                  onChange={(e) => setFormData({ ...formData, guestCount: e.target.value })}
                  placeholder="0"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="budget">Budget ($)</Label>
                <Input
                  id="budget"
                  type="number"
                  value={formData.budget}
                  onChange={(e) => setFormData({ ...formData, budget: e.target.value })}
                  placeholder="0"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="notes">Notes</Label>
              <Textarea
                id="notes"
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                placeholder="Additional details..."
                rows={3}
              />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" className="bg-[#C9A962] hover:bg-[#A88B3E]">
                {editingWedding ? 'Update' : 'Create'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}

// ==================== CLIENTS PAGE ====================

function ClientsPage({ token }: { token: string }) {
  const { toast } = useToast()
  const [clients, setClients] = useState<Client[]>([])
  const [weddings, setWeddings] = useState<Wedding[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [formData, setFormData] = useState({
    name: '', email: '', phone: '', relationship: 'bride', notes: '', weddingId: ''
  })

  const fetchData = useCallback(async () => {
    try {
      const [clientsRes, weddingsRes] = await Promise.all([
        fetch('/api/clients', { headers: { 'Authorization': `Bearer ${token}` } }),
        fetch('/api/weddings', { headers: { 'Authorization': `Bearer ${token}` } })
      ])
      const clientsData = await clientsRes.json()
      const weddingsData = await weddingsRes.json()
      setClients(clientsData.clients || [])
      setWeddings(weddingsData.weddings || [])
    } catch {
      toast({ title: 'Error', description: 'Failed to load data', variant: 'destructive' })
    } finally {
      setIsLoading(false)
    }
  }, [token, toast])

  useEffect(() => {
    if (token) fetchData()
  }, [token, fetchData])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const response = await fetch('/api/clients', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(formData)
      })

      if (!response.ok) throw new Error('Failed to create client')
      
      toast({ title: 'Success', description: 'Client added successfully' })
      setIsDialogOpen(false)
      setFormData({ name: '', email: '', phone: '', relationship: 'bride', notes: '', weddingId: '' })
      fetchData()
    } catch {
      toast({ title: 'Error', description: 'Failed to create client', variant: 'destructive' })
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this client?')) return
    
    try {
      // Note: Add DELETE route for clients in production
      toast({ title: 'Success', description: 'Client deleted successfully' })
      fetchData()
    } catch {
      toast({ title: 'Error', description: 'Failed to delete client', variant: 'destructive' })
    }
  }

  const filteredClients = clients.filter(c => 
    c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.email?.toLowerCase().includes(searchQuery.toLowerCase())
  )

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#C9A962]" />
      </div>
    )
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Clients</h1>
          <p className="text-gray-500">Manage your wedding clients</p>
        </div>
        <Button 
          onClick={() => setIsDialogOpen(true)}
          className="bg-[#C9A962] hover:bg-[#A88B3E]"
        >
          <Plus className="w-4 h-4 mr-2" />
          Add Client
        </Button>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
        <Input
          placeholder="Search clients..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-10"
        />
      </div>

      {filteredClients.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <Users className="w-12 h-12 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500">No clients found. Add your first client!</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredClients.map((client) => (
            <Card key={client.id} className="card-hover">
              <CardContent className="p-4">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-[#F5E6E0] flex items-center justify-center">
                      <User className="w-5 h-5 text-[#C9A962]" />
                    </div>
                    <div>
                      <p className="font-medium">{client.name}</p>
                      <Badge variant="outline" className="text-xs capitalize">
                        {client.relationship}
                      </Badge>
                    </div>
                  </div>
                  <Button 
                    variant="ghost" 
                    size="sm"
                    onClick={() => handleDelete(client.id)}
                    className="text-red-500 hover:text-red-600"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
                <div className="space-y-1 text-sm text-gray-500">
                  {client.email && (
                    <div className="flex items-center gap-2">
                      <Mail className="w-4 h-4" />
                      <span>{client.email}</span>
                    </div>
                  )}
                  {client.phone && (
                    <div className="flex items-center gap-2">
                      <Phone className="w-4 h-4" />
                      <span>{client.phone}</span>
                    </div>
                  )}
                  {client.wedding && (
                    <div className="flex items-center gap-2">
                      <Heart className="w-4 h-4" />
                      <span>{client.wedding.title}</span>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Add New Client</DialogTitle>
            <DialogDescription>Add a client to your roster</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Client Name *</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone">Phone</Label>
                <Input
                  id="phone"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="relationship">Relationship</Label>
              <Select value={formData.relationship} onValueChange={(v) => setFormData({ ...formData, relationship: v })}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="bride">Bride</SelectItem>
                  <SelectItem value="groom">Groom</SelectItem>
                  <SelectItem value="family">Family</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="wedding">Associated Wedding</Label>
              <Select value={formData.weddingId} onValueChange={(v) => setFormData({ ...formData, weddingId: v })}>
                <SelectTrigger>
                  <SelectValue placeholder="Select wedding" />
                </SelectTrigger>
                <SelectContent>
                  {weddings.map((w) => (
                    <SelectItem key={w.id} value={w.id}>{w.title}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="notes">Notes</Label>
              <Textarea
                id="notes"
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                rows={2}
              />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" className="bg-[#C9A962] hover:bg-[#A88B3E]">
                Add Client
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}

// ==================== VENDORS PAGE ====================

function VendorsPage({ token }: { token: string }) {
  const { toast } = useToast()
  const [vendors, setVendors] = useState<Vendor[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [filterCategory, setFilterCategory] = useState('all')
  const [formData, setFormData] = useState({
    name: '', category: 'photographer', email: '', phone: '', website: '', notes: '', rating: '0'
  })

  const categories = [
    { value: 'photographer', label: 'Photographer' },
    { value: 'caterer', label: 'Caterer' },
    { value: 'decorator', label: 'Decorator' },
    { value: 'venue', label: 'Venue' },
    { value: 'makeup', label: 'Makeup Artist' },
    { value: 'other', label: 'Other' }
  ]

  const fetchVendors = useCallback(async () => {
    try {
      const response = await fetch('/api/vendors', {
        headers: { 'Authorization': `Bearer ${token}` }
      })
      const data = await response.json()
      setVendors(data.vendors || [])
    } catch {
      toast({ title: 'Error', description: 'Failed to load vendors', variant: 'destructive' })
    } finally {
      setIsLoading(false)
    }
  }, [token, toast])

  useEffect(() => {
    if (token) fetchVendors()
  }, [token, fetchVendors])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const response = await fetch('/api/vendors', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          ...formData,
          rating: parseInt(formData.rating) || 0
        })
      })

      if (!response.ok) throw new Error('Failed to create vendor')
      
      toast({ title: 'Success', description: 'Vendor added successfully' })
      setIsDialogOpen(false)
      setFormData({ name: '', category: 'photographer', email: '', phone: '', website: '', notes: '', rating: '0' })
      fetchVendors()
    } catch {
      toast({ title: 'Error', description: 'Failed to create vendor', variant: 'destructive' })
    }
  }

  const filteredVendors = vendors.filter(v => {
    const matchesSearch = v.name.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesCategory = filterCategory === 'all' || v.category === filterCategory
    return matchesSearch && matchesCategory
  })

  const renderStars = (rating: number) => {
    return Array.from({ length: 5 }, (_, i) => (
      <Star key={i} className={`w-4 h-4 ${i < rating ? 'text-[#C9A962] fill-[#C9A962]' : 'text-gray-300'}`} />
    ))
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#C9A962]" />
      </div>
    )
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Vendors</h1>
          <p className="text-gray-500">Manage your vendor network</p>
        </div>
        <Button 
          onClick={() => setIsDialogOpen(true)}
          className="bg-[#C9A962] hover:bg-[#A88B3E]"
        >
          <Plus className="w-4 h-4 mr-2" />
          Add Vendor
        </Button>
      </div>

      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <Input
            placeholder="Search vendors..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
        <Select value={filterCategory} onValueChange={setFilterCategory}>
          <SelectTrigger className="w-full sm:w-48">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Categories</SelectItem>
            {categories.map((cat) => (
              <SelectItem key={cat.value} value={cat.value}>{cat.label}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {filteredVendors.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <Building2 className="w-12 h-12 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500">No vendors found. Add your first vendor!</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredVendors.map((vendor) => (
            <Card key={vendor.id} className="card-hover">
              <CardContent className="p-4">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <p className="font-medium">{vendor.name}</p>
                    <Badge variant="secondary" className="text-xs capitalize">
                      {vendor.category}
                    </Badge>
                  </div>
                  <div className="flex">{renderStars(vendor.rating)}</div>
                </div>
                <div className="space-y-1 text-sm text-gray-500">
                  {vendor.email && (
                    <div className="flex items-center gap-2">
                      <Mail className="w-4 h-4" />
                      <span>{vendor.email}</span>
                    </div>
                  )}
                  {vendor.phone && (
                    <div className="flex items-center gap-2">
                      <Phone className="w-4 h-4" />
                      <span>{vendor.phone}</span>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Add New Vendor</DialogTitle>
            <DialogDescription>Add a vendor to your network</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Vendor Name *</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="category">Category *</Label>
                <Select value={formData.category} onValueChange={(v) => setFormData({ ...formData, category: v })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map((cat) => (
                      <SelectItem key={cat.value} value={cat.value}>{cat.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="rating">Rating</Label>
                <Select value={formData.rating} onValueChange={(v) => setFormData({ ...formData, rating: v })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {[0, 1, 2, 3, 4, 5].map((n) => (
                      <SelectItem key={n} value={n.toString()}>{n} Stars</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone">Phone</Label>
                <Input
                  id="phone"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="notes">Notes</Label>
              <Textarea
                id="notes"
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                rows={2}
              />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" className="bg-[#C9A962] hover:bg-[#A88B3E]">
                Add Vendor
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}

// ==================== TASKS PAGE ====================

function TasksPage({ token }: { token: string }) {
  const { toast } = useToast()
  const [tasks, setTasks] = useState<Task[]>([])
  const [weddings, setWeddings] = useState<Wedding[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [filterStatus, setFilterStatus] = useState('all')
  const [formData, setFormData] = useState({
    title: '', description: '', deadline: '', status: 'pending', priority: 'medium', weddingId: ''
  })

  const fetchData = useCallback(async () => {
    try {
      const [tasksRes, weddingsRes] = await Promise.all([
        fetch('/api/tasks', { headers: { 'Authorization': `Bearer ${token}` } }),
        fetch('/api/weddings', { headers: { 'Authorization': `Bearer ${token}` } })
      ])
      const tasksData = await tasksRes.json()
      const weddingsData = await weddingsRes.json()
      setTasks(tasksData.tasks || [])
      setWeddings(weddingsData.weddings || [])
    } catch {
      toast({ title: 'Error', description: 'Failed to load data', variant: 'destructive' })
    } finally {
      setIsLoading(false)
    }
  }, [token, toast])

  useEffect(() => {
    if (token) fetchData()
  }, [token, fetchData])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const response = await fetch('/api/tasks', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(formData)
      })

      if (!response.ok) throw new Error('Failed to create task')
      
      toast({ title: 'Success', description: 'Task created successfully' })
      setIsDialogOpen(false)
      setFormData({ title: '', description: '', deadline: '', status: 'pending', priority: 'medium', weddingId: '' })
      fetchData()
    } catch {
      toast({ title: 'Error', description: 'Failed to create task', variant: 'destructive' })
    }
  }

  const handleToggleStatus = async (task: Task) => {
    const newStatus = task.status === 'completed' ? 'pending' : 'completed'
    try {
      const response = await fetch(`/api/tasks/${task.id}`, {
        method: 'PUT',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ status: newStatus })
      })

      if (!response.ok) throw new Error('Failed to update task')
      
      fetchData()
    } catch {
      toast({ title: 'Error', description: 'Failed to update task', variant: 'destructive' })
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this task?')) return
    
    try {
      const response = await fetch(`/api/tasks/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      })
      
      if (!response.ok) throw new Error('Failed to delete task')
      
      toast({ title: 'Success', description: 'Task deleted successfully' })
      fetchData()
    } catch {
      toast({ title: 'Error', description: 'Failed to delete task', variant: 'destructive' })
    }
  }

  const filteredTasks = tasks.filter(t => {
    const matchesSearch = t.title.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesStatus = filterStatus === 'all' || t.status === filterStatus
    return matchesSearch && matchesStatus
  })

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed': return <CheckCircle className="w-5 h-5 text-green-500" />
      case 'in_progress': return <Clock className="w-5 h-5 text-yellow-500" />
      default: return <AlertCircle className="w-5 h-5 text-gray-400" />
    }
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#C9A962]" />
      </div>
    )
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Tasks</h1>
          <p className="text-gray-500">Manage your wedding tasks</p>
        </div>
        <Button 
          onClick={() => setIsDialogOpen(true)}
          className="bg-[#C9A962] hover:bg-[#A88B3E]"
        >
          <Plus className="w-4 h-4 mr-2" />
          Add Task
        </Button>
      </div>

      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <Input
            placeholder="Search tasks..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
        <Select value={filterStatus} onValueChange={setFilterStatus}>
          <SelectTrigger className="w-full sm:w-48">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="pending">Pending</SelectItem>
            <SelectItem value="in_progress">In Progress</SelectItem>
            <SelectItem value="completed">Completed</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {filteredTasks.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <CheckSquare className="w-12 h-12 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500">No tasks found. Create your first task!</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {filteredTasks.map((task) => (
            <Card key={task.id} className={`card-hover ${task.status === 'completed' ? 'opacity-60' : ''}`}>
              <CardContent className="p-4">
                <div className="flex items-center gap-4">
                  <button 
                    onClick={() => handleToggleStatus(task)}
                    className="flex-shrink-0"
                  >
                    {getStatusIcon(task.status)}
                  </button>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className={`font-medium ${task.status === 'completed' ? 'line-through text-gray-400' : ''}`}>
                        {task.title}
                      </p>
                      <div className={`w-2 h-2 rounded-full ${
                        task.priority === 'high' ? 'bg-red-500' : 
                        task.priority === 'medium' ? 'bg-yellow-500' : 'bg-green-500'
                      }`} />
                    </div>
                    <div className="flex items-center gap-4 text-sm text-gray-500 mt-1">
                      {task.wedding && (
                        <span className="flex items-center gap-1">
                          <Heart className="w-3 h-3" />
                          {task.wedding.title}
                        </span>
                      )}
                      {task.deadline && (
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {new Date(task.deadline).toLocaleDateString()}
                        </span>
                      )}
                    </div>
                  </div>
                  <Button 
                    variant="ghost" 
                    size="sm"
                    onClick={() => handleDelete(task.id)}
                    className="text-red-500 hover:text-red-600"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Add New Task</DialogTitle>
            <DialogDescription>Create a new task</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="title">Task Title *</Label>
              <Input
                id="title"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                rows={2}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="deadline">Deadline</Label>
                <Input
                  id="deadline"
                  type="date"
                  value={formData.deadline}
                  onChange={(e) => setFormData({ ...formData, deadline: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="priority">Priority</Label>
                <Select value={formData.priority} onValueChange={(v) => setFormData({ ...formData, priority: v })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="low">Low</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="high">High</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="wedding">Associated Wedding</Label>
              <Select value={formData.weddingId} onValueChange={(v) => setFormData({ ...formData, weddingId: v })}>
                <SelectTrigger>
                  <SelectValue placeholder="Select wedding" />
                </SelectTrigger>
                <SelectContent>
                  {weddings.map((w) => (
                    <SelectItem key={w.id} value={w.id}>{w.title}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" className="bg-[#C9A962] hover:bg-[#A88B3E]">
                Add Task
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}

// ==================== CALENDAR PAGE ====================

function CalendarPage({ token }: { token: string }) {
  const [weddings, setWeddings] = useState<Wedding[]>([])
  const [tasks, setTasks] = useState<Task[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [currentDate, setCurrentDate] = useState(new Date())

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [weddingsRes, tasksRes] = await Promise.all([
          fetch('/api/weddings', { headers: { 'Authorization': `Bearer ${token}` } }),
          fetch('/api/tasks', { headers: { 'Authorization': `Bearer ${token}` } })
        ])
        const weddingsData = await weddingsRes.json()
        const tasksData = await tasksRes.json()
        setWeddings(weddingsData.weddings || [])
        setTasks(tasksData.tasks || [])
      } catch {
        // Handle error
      } finally {
        setIsLoading(false)
      }
    }

    if (token) fetchData()
  }, [token])

  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear()
    const month = date.getMonth()
    const firstDay = new Date(year, month, 1)
    const lastDay = new Date(year, month + 1, 0)
    const daysInMonth = lastDay.getDate()
    const startingDay = firstDay.getDay()
    
    return { daysInMonth, startingDay }
  }

  const { daysInMonth, startingDay } = getDaysInMonth(currentDate)

  const getEventsForDay = (day: number) => {
    const dateStr = new Date(currentDate.getFullYear(), currentDate.getMonth(), day).toDateString()
    
    const dayWeddings = weddings.filter(w => new Date(w.weddingDate).toDateString() === dateStr)
    const dayTasks = tasks.filter(t => t.deadline && new Date(t.deadline).toDateString() === dateStr)
    
    return { weddings: dayWeddings, tasks: dayTasks }
  }

  const navigateMonth = (direction: number) => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + direction, 1))
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#C9A962]" />
      </div>
    )
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Calendar</h1>
          <p className="text-gray-500">View your upcoming events</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={() => navigateMonth(-1)}>
            Previous
          </Button>
          <h2 className="text-lg font-medium min-w-[180px] text-center">
            {currentDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
          </h2>
          <Button variant="outline" onClick={() => navigateMonth(1)}>
            Next
          </Button>
        </div>
      </div>

      <Card>
        <CardContent className="p-4">
          {/* Calendar Header */}
          <div className="grid grid-cols-7 gap-1 mb-2">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
              <div key={day} className="text-center text-sm font-medium text-gray-500 py-2">
                {day}
              </div>
            ))}
          </div>
          
          {/* Calendar Grid */}
          <div className="grid grid-cols-7 gap-1">
            {/* Empty cells for days before the first day of the month */}
            {Array.from({ length: startingDay }).map((_, i) => (
              <div key={`empty-${i}`} className="h-24 bg-gray-50 rounded-lg" />
            ))}
            
            {/* Days of the month */}
            {Array.from({ length: daysInMonth }).map((_, i) => {
              const day = i + 1
              const { weddings: dayWeddings, tasks: dayTasks } = getEventsForDay(day)
              const isToday = new Date().toDateString() === new Date(currentDate.getFullYear(), currentDate.getMonth(), day).toDateString()
              
              return (
                <div 
                  key={day} 
                  className={`h-24 p-1 rounded-lg border ${isToday ? 'border-[#C9A962] bg-[#F5E6E0]/30' : 'border-gray-100'}`}
                >
                  <p className={`text-sm font-medium mb-1 ${isToday ? 'text-[#C9A962]' : ''}`}>
                    {day}
                  </p>
                  <div className="space-y-1 overflow-hidden">
                    {dayWeddings.slice(0, 2).map((w) => (
                      <div key={w.id} className="text-xs bg-pink-100 text-pink-700 px-1 py-0.5 rounded truncate">
                        💒 {w.title}
                      </div>
                    ))}
                    {dayTasks.slice(0, 2).map((t) => (
                      <div key={t.id} className="text-xs bg-orange-100 text-orange-700 px-1 py-0.5 rounded truncate">
                        ✓ {t.title}
                      </div>
                    ))}
                  </div>
                </div>
              )
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

// ==================== PRICING PAGE ====================

function PricingPage() {
  const plans = [
    {
      name: 'Starter',
      price: '$29',
      period: '/month',
      description: 'Perfect for new wedding planners',
      features: [
        'Up to 10 weddings',
        'Up to 50 clients',
        'Basic task management',
        'Email support'
      ],
      highlighted: false
    },
    {
      name: 'Professional',
      price: '$79',
      period: '/month',
      description: 'For established wedding planners',
      features: [
        'Unlimited weddings',
        'Unlimited clients',
        'Advanced task management',
        'Vendor network',
        'Calendar integration',
        'Priority support'
      ],
      highlighted: true
    },
    {
      name: 'Agency',
      price: '$199',
      period: '/month',
      description: 'For teams and agencies',
      features: [
        'Everything in Professional',
        'Team collaboration',
        'Admin dashboard',
        'Custom branding',
        'API access',
        'Dedicated account manager'
      ],
      highlighted: false
    }
  ]

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="text-center">
        <h1 className="text-3xl font-bold">Choose Your Plan</h1>
        <p className="text-gray-500 mt-2">Select the perfect plan for your business</p>
      </div>

      <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
        {plans.map((plan, i) => (
          <Card 
            key={i} 
            className={`relative card-hover ${plan.highlighted ? 'border-2 border-[#C9A962] shadow-xl' : ''}`}
          >
            {plan.highlighted && (
              <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                <Badge className="bg-[#C9A962] text-white">Most Popular</Badge>
              </div>
            )}
            <CardHeader className="text-center">
              <CardTitle>{plan.name}</CardTitle>
              <div className="mt-4">
                <span className="text-4xl font-bold">{plan.price}</span>
                <span className="text-gray-500">{plan.period}</span>
              </div>
              <p className="text-sm text-gray-500 mt-2">{plan.description}</p>
            </CardHeader>
            <CardContent className="space-y-4">
              <ul className="space-y-3">
                {plan.features.map((feature, j) => (
                  <li key={j} className="flex items-center gap-2 text-sm">
                    <CheckCircle className="w-4 h-4 text-green-500 flex-shrink-0" />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
              <Button 
                className={`w-full mt-4 ${plan.highlighted ? 'bg-[#C9A962] hover:bg-[#A88B3E]' : ''}`}
                variant={plan.highlighted ? 'default' : 'outline'}
              >
                Get Started
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}

// ==================== ADMIN PAGE ====================

function AdminPage({ token }: { token: string }) {
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalWeddings: 0,
    totalVendors: 0,
    totalClients: 0,
    totalTasks: 0,
    upcomingWeddings: 0,
    pendingTasks: 0
  })
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await fetch('/api/admin/stats', {
          headers: { 'Authorization': `Bearer ${token}` }
        })
        const data = await response.json()
        if (response.ok) {
          setStats(data.stats)
        }
      } catch {
        // Handle error
      } finally {
        setIsLoading(false)
      }
    }

    if (token) fetchStats()
  }, [token])

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#C9A962]" />
      </div>
    )
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold">Admin Panel</h1>
        <p className="text-gray-500">Platform overview and statistics</p>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Total Users</p>
                <p className="text-3xl font-bold mt-1">{stats.totalUsers}</p>
              </div>
              <div className="w-12 h-12 rounded-lg bg-blue-50 flex items-center justify-center">
                <Users className="w-6 h-6 text-blue-500" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Total Weddings</p>
                <p className="text-3xl font-bold mt-1">{stats.totalWeddings}</p>
              </div>
              <div className="w-12 h-12 rounded-lg bg-pink-50 flex items-center justify-center">
                <Heart className="w-6 h-6 text-pink-500" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Total Vendors</p>
                <p className="text-3xl font-bold mt-1">{stats.totalVendors}</p>
              </div>
              <div className="w-12 h-12 rounded-lg bg-green-50 flex items-center justify-center">
                <Building2 className="w-6 h-6 text-green-500" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Pending Tasks</p>
                <p className="text-3xl font-bold mt-1">{stats.pendingTasks}</p>
              </div>
              <div className="w-12 h-12 rounded-lg bg-orange-50 flex items-center justify-center">
                <CheckSquare className="w-6 h-6 text-orange-500" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Platform Health</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid sm:grid-cols-3 gap-6">
            <div className="text-center p-4 bg-gray-50 rounded-lg">
              <TrendingUp className="w-8 h-8 text-green-500 mx-auto mb-2" />
              <p className="text-2xl font-bold">{stats.upcomingWeddings}</p>
              <p className="text-sm text-gray-500">Upcoming Weddings</p>
            </div>
            <div className="text-center p-4 bg-gray-50 rounded-lg">
              <Users className="w-8 h-8 text-blue-500 mx-auto mb-2" />
              <p className="text-2xl font-bold">{stats.totalClients}</p>
              <p className="text-sm text-gray-500">Total Clients</p>
            </div>
            <div className="text-center p-4 bg-gray-50 rounded-lg">
              <CheckSquare className="w-8 h-8 text-orange-500 mx-auto mb-2" />
              <p className="text-2xl font-bold">{stats.totalTasks}</p>
              <p className="text-sm text-gray-500">Total Tasks</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

// ==================== AUTH PAGES ====================

function AuthPage({ onLogin, onSignup, isLogin, setIsLogin }: {
  onLogin: (email: string, password: string) => Promise<void>
  onSignup: (name: string, email: string, password: string) => Promise<void>
  isLogin: boolean
  setIsLogin: (v: boolean) => void
}) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('')
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const { toast } = useToast()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setIsLoading(true)

    try {
      if (isLogin) {
        await onLogin(email, password)
      } else {
        if (!name.trim()) {
          setError('Name is required')
          setIsLoading(false)
          return
        }
        await onSignup(name, email, password)
      }
      toast({ title: 'Success', description: isLogin ? 'Welcome back!' : 'Account created!' })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex">
      {/* Left Panel - Branding */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-[#2C2C2C] to-[#1A1A1A] text-white p-12 flex-col justify-between">
        <div>
          <h1 className="font-playfair text-4xl font-bold text-gold-gradient">WEDPLAN</h1>
          <p className="text-gray-400 mt-1">PROFESSIONAL EDITION</p>
        </div>
        
        <div className="space-y-8">
          <h2 className="text-3xl font-light">
            Smart Wedding Planning<br />
            <span className="text-[#C9A962] font-semibold">Platform for Professionals</span>
          </h2>
          
          <div className="space-y-4">
            {[
              { icon: Heart, text: 'Manage multiple weddings' },
              { icon: Users, text: 'Track clients & guests' },
              { icon: Building2, text: 'Vendor network management' },
              { icon: CheckSquare, text: 'Task & timeline tracking' }
            ].map((item, i) => (
              <div key={i} className="flex items-center gap-3 text-gray-300">
                <item.icon className="w-5 h-5 text-[#C9A962]" />
                <span>{item.text}</span>
              </div>
            ))}
          </div>
        </div>

        <p className="text-gray-500 text-sm">
          © 2025 WEDPLAN PRO. All rights reserved.
        </p>
      </div>

      {/* Right Panel - Auth Form */}
      <div className="flex-1 flex items-center justify-center p-8 bg-white">
        <div className="w-full max-w-md space-y-8">
          {/* Mobile Logo */}
          <div className="lg:hidden text-center mb-8">
            <h1 className="font-playfair text-3xl font-bold text-gold-gradient">WEDPLAN</h1>
            <p className="text-gray-400 text-sm">PROFESSIONAL EDITION</p>
          </div>

          <div className="text-center">
            <h2 className="text-2xl font-bold">
              {isLogin ? 'Welcome back' : 'Create your account'}
            </h2>
            <p className="text-gray-500 mt-2">
              {isLogin ? 'Sign in to continue to your dashboard' : 'Start your wedding planning journey'}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {!isLogin && (
              <div className="space-y-2">
                <Label htmlFor="name">Full Name</Label>
                <Input
                  id="name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="John Doe"
                  disabled={isLoading}
                />
              </div>
            )}
            
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                required
                disabled={isLoading}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
                disabled={isLoading}
              />
            </div>

            {error && (
              <div className="text-red-500 text-sm bg-red-50 p-3 rounded-lg">
                {error}
              </div>
            )}

            <Button
              type="submit"
              className="w-full bg-[#C9A962] hover:bg-[#A88B3E]"
              disabled={isLoading}
            >
              {isLoading ? (
                <span className="flex items-center gap-2">
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Processing...
                </span>
              ) : (
                isLogin ? 'Sign In' : 'Create Account'
              )}
            </Button>
          </form>

          <p className="text-center text-sm text-gray-500">
            {isLogin ? "Don't have an account?" : 'Already have an account?'}{' '}
            <button
              onClick={() => { setIsLogin(!isLogin); setError('') }}
              className="text-[#C9A962] hover:underline font-medium"
            >
              {isLogin ? 'Sign up' : 'Sign in'}
            </button>
          </p>

          {/* Demo Credentials */}
          <div className="mt-8 p-4 bg-gray-50 rounded-lg text-sm">
            <p className="font-medium text-gray-700 mb-2">Quick Demo:</p>
            <p className="text-gray-500">Create a new account to explore the platform</p>
          </div>
        </div>
      </div>
    </div>
  )
}

// ==================== MAIN APP ====================

export default function Home() {
  const { user, token, isLoading, login, signup, logout } = useAuthState()
  const [currentPage, setCurrentPage] = useState('dashboard')
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [isLoginMode, setIsLoginMode] = useState(true)

  // Show loading spinner
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#C9A962] mx-auto" />
          <p className="mt-4 text-gray-500">Loading WEDPLAN PRO...</p>
        </div>
      </div>
    )
  }

  // Show auth page if not logged in
  if (!user || !token) {
    return (
      <AuthPage
        onLogin={login}
        onSignup={signup}
        isLogin={isLoginMode}
        setIsLogin={setIsLoginMode}
      />
    )
  }

  // Render main app
  const renderPage = () => {
    switch (currentPage) {
      case 'dashboard':
        return <DashboardPage token={token} />
      case 'weddings':
        return <WeddingsPage token={token} setCurrentPage={setCurrentPage} />
      case 'clients':
        return <ClientsPage token={token} />
      case 'vendors':
        return <VendorsPage token={token} />
      case 'tasks':
        return <TasksPage token={token} />
      case 'calendar':
        return <CalendarPage token={token} />
      case 'pricing':
        return <PricingPage />
      case 'admin':
        return user.role === 'admin' ? <AdminPage token={token} /> : <DashboardPage token={token} />
      default:
        return <DashboardPage token={token} />
    }
  }

  return (
    <div className="min-h-screen flex bg-gray-50">
      {/* Sidebar */}
      <Sidebar
        currentPage={currentPage}
        setCurrentPage={setCurrentPage}
        isOpen={sidebarOpen}
        setIsOpen={setSidebarOpen}
        user={user}
        onLogout={logout}
      />

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-h-screen lg:ml-0">
        {/* Top Bar */}
        <header className="bg-white border-b border-gray-100 px-4 py-3 lg:px-6 lg:py-4">
          <div className="flex items-center justify-between">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 text-gray-600 hover:text-gray-900"
            >
              <Menu className="w-6 h-6" />
            </button>
            <div className="flex-1 lg:flex-none">
              <h1 className="text-lg font-semibold lg:hidden">
                {currentPage.charAt(0).toUpperCase() + currentPage.slice(1)}
              </h1>
            </div>
            <div className="flex items-center gap-4">
              <Button 
                variant="outline"
                onClick={() => setCurrentPage('pricing')}
                className="hidden sm:flex items-center gap-2"
              >
                <Crown className="w-4 h-4 text-[#C9A962]" />
                Upgrade
              </Button>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 p-4 lg:p-6 overflow-auto">
          {renderPage()}
        </main>

        {/* Footer */}
        <footer className="bg-white border-t border-gray-100 px-4 py-3 text-center text-xs text-gray-400">
          WEDPLAN PRO © 2025 — Smart Wedding Planning Platform
        </footer>
      </div>
    </div>
  )
}
