import {
  LayoutDashboard,
  MapPin,
  Ticket,
  TrainFront,
  Users,
} from "lucide-react"

const overview = {
  href: "/dashboard",
  label: "Overview",
  description: "Your dashboard at a glance.",
  icon: LayoutDashboard,
}

// Each role sees a different dashboard menu.
export const dashboardLinksByRole = {
  admin: [
    overview,
    {
      href: "/dashboard/users",
      label: "Users",
      description: "Change a user's role.",
      icon: Users,
    },
    {
      href: "/dashboard/schedules",
      label: "Schedules",
      description: "All train schedules.",
      icon: TrainFront,
    },
    {
      href: "/dashboard/bookings",
      label: "Bookings",
      description: "All passenger bookings.",
      icon: Ticket,
    },
    {
      href: "/dashboard/stations",
      label: "Stations",
      description: "Manage stations.",
      icon: MapPin,
    },
  ],
  operator: [
    overview,
    {
      href: "/dashboard/schedules",
      label: "My schedules",
      description: "Your published schedules and occupancy.",
      icon: TrainFront,
    },
  ],
  passenger: [
    overview,
    {
      href: "/dashboard/bookings",
      label: "My bookings",
      description: "Your bookings and tickets.",
      icon: Ticket,
    },
  ],
}
