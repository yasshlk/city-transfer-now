import { Skeleton } from "@/components/ui/skeleton"
import { Card, CardContent, CardHeader } from "@/components/ui/card"

// Booking Form Skeleton
export function BookingFormSkeleton() {
  return (
    <Card className="w-full max-w-2xl mx-auto shadow-form bg-gradient-card">
      <CardHeader className="text-center py-10 bg-gradient-to-br from-blue-50 via-primary/5 to-purple-50 border-b-2 border-primary/20 shadow-sm">
        <div className="flex justify-center mb-6">
          <Skeleton className="h-16 w-16 rounded-full" />
        </div>
        <Skeleton className="h-12 w-64 mx-auto mb-4" />
        <Skeleton className="h-6 w-96 mx-auto mb-6" />
        <div className="flex justify-center">
          <div className="flex items-center gap-8">
            {[1, 2, 3].map((i) => (
              <div key={i} className="flex items-center gap-3">
                <Skeleton className="w-3 h-3 rounded-full" />
                <Skeleton className="h-4 w-24" />
              </div>
            ))}
          </div>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-8 px-6 pb-8">
        {/* Ride Type Selection Skeleton */}
        <div className="space-y-3">
          <Skeleton className="h-6 w-48" />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-16 w-full" />
            ))}
          </div>
        </div>

        {/* Location Selection Skeleton */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[1, 2].map((i) => (
            <div key={i} className="space-y-2">
              <Skeleton className="h-5 w-32" />
              <Skeleton className="h-10 w-full" />
            </div>
          ))}
        </div>

        {/* Price Skeleton */}
        <Skeleton className="h-32 w-full" />

        {/* Date and Time Skeleton */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[1, 2].map((i) => (
            <div key={i} className="space-y-2">
              <Skeleton className="h-5 w-24" />
              <Skeleton className="h-10 w-full" />
            </div>
          ))}
        </div>

        {/* Passenger and Nationality Skeleton */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[1, 2].map((i) => (
            <div key={i} className="space-y-2">
              <Skeleton className="h-5 w-20" />
              <Skeleton className="h-10 w-full" />
            </div>
          ))}
        </div>

        {/* Client Information Skeleton */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[1, 2].map((i) => (
            <div key={i} className="space-y-2">
              <Skeleton className="h-5 w-24" />
              <Skeleton className="h-10 w-full" />
            </div>
          ))}
        </div>

        {/* Submit Button Skeleton */}
        <Skeleton className="h-12 w-full" />
      </CardContent>
    </Card>
  )
}

// Location Selector Skeleton
export function LocationSelectorSkeleton() {
  return (
    <div className="space-y-2">
      <Skeleton className="h-5 w-32" />
      <Skeleton className="h-10 w-full" />
    </div>
  )
}

// Price Display Skeleton
export function PriceDisplaySkeleton() {
  return (
    <div className="bg-primary/5 border border-primary/20 p-4 rounded-lg">
      <div className="space-y-3">
        <div className="flex justify-between items-center">
          <Skeleton className="h-6 w-32" />
          <Skeleton className="h-6 w-24" />
        </div>
        <div className="border-t pt-3 space-y-2">
          <div className="flex justify-between">
            <Skeleton className="h-4 w-28" />
            <Skeleton className="h-4 w-20" />
          </div>
          <div className="flex justify-between">
            <Skeleton className="h-4 w-32" />
            <Skeleton className="h-4 w-24" />
          </div>
        </div>
      </div>
    </div>
  )
}

// Mobile Header Skeleton
export function MobileHeaderSkeleton() {
  return (
    <div className="sticky top-0 z-50 bg-gradient-hero text-primary-foreground shadow-lg">
      <div className="container mx-auto px-1 py-1 sm:px-4 sm:py-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 sm:gap-4">
          <div className="flex items-center gap-1 sm:gap-3 min-w-0">
            <Skeleton className="h-8 w-8 sm:h-12 sm:w-12 rounded-lg" />
            <div className="min-w-0">
              <Skeleton className="h-6 w-32 sm:h-8 sm:w-40" />
              <Skeleton className="h-4 w-24 sm:h-5 sm:w-32 mt-1" />
            </div>
          </div>
          
          <div className="flex items-center justify-end gap-1 sm:gap-3 w-full sm:w-auto">
            <Skeleton className="h-4 w-20 sm:h-5 sm:w-24" />
            <div className="flex items-center gap-1 sm:gap-2">
              <Skeleton className="h-6 w-16 sm:h-9 sm:w-20" />
              <Skeleton className="h-6 w-16 sm:h-9 sm:w-20" />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

// Features Section Skeleton
export function FeaturesSkeleton() {
  return (
    <section className="py-16 bg-secondary/30">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <Skeleton className="h-8 w-64 mx-auto mb-4" />
          <Skeleton className="h-6 w-96 mx-auto" />
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map((i) => (
            <Card key={i} className="text-center hover:shadow-card transition-all duration-300 bg-gradient-card">
              <CardContent className="p-6">
                <Skeleton className="w-16 h-16 rounded-full mx-auto mb-4" />
                <Skeleton className="h-6 w-32 mx-auto mb-2" />
                <Skeleton className="h-4 w-full" />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  )
}

// Admin Dashboard Skeleton
export function AdminDashboardSkeleton() {
  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[1, 2, 3, 4].map((i) => (
          <Card key={i} className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-4 w-4" />
            </CardHeader>
            <CardContent>
              <Skeleton className="h-8 w-16 mb-2" />
              <Skeleton className="h-4 w-32" />
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <Skeleton className="h-6 w-32" />
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {[1, 2, 3, 4, 5].map((i) => (
                <div key={i} className="flex items-center gap-3 p-3 rounded-lg bg-gray-50">
                  <Skeleton className="w-2 h-2 rounded-full" />
                  <div className="flex-1">
                    <Skeleton className="h-4 w-48 mb-1" />
                    <Skeleton className="h-3 w-24" />
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <Skeleton className="h-6 w-32" />
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-4">
              {[1, 2, 3, 4].map((i) => (
                <Skeleton key={i} className="h-20 w-full" />
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

// Driver List Skeleton
export function DriverListSkeleton() {
  return (
    <div className="space-y-3">
      {[1, 2, 3, 4, 5].map((i) => (
        <div key={i} className="group relative bg-white border border-gray-200 rounded-lg p-3 sm:p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3 flex-1">
              <div className="relative">
                <Skeleton className="w-10 h-10 sm:w-12 sm:h-12 rounded-full" />
                <Skeleton className="absolute -top-1 -right-1 w-4 h-4 sm:w-5 sm:h-5 rounded-full" />
              </div>
              
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <Skeleton className="h-4 w-32" />
                  <Skeleton className="h-5 w-20 rounded-full" />
                </div>
                
                <div className="grid grid-cols-3 gap-3">
                  <Skeleton className="h-3 w-24" />
                  <Skeleton className="h-3 w-20" />
                  <Skeleton className="h-3 w-16" />
                </div>
              </div>
            </div>
            
            <div className="flex items-center gap-1.5 sm:ml-3">
              {[1, 2, 3].map((j) => (
                <Skeleton key={j} className="h-8 w-8 sm:h-8 sm:w-8" />
              ))}
            </div>
          </div>
        </div>
      ))}
    </div>
  )
} 