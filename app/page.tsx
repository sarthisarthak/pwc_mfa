"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import {
  Play,
  Users,
  Star,
  Clock,
  BookOpen,
  Award,
  CheckCircle,
  ArrowRight,
  Globe,
  Smartphone,
  Code,
  Brain,
  Palette,
  TrendingUp,
} from "lucide-react";

const featuredCourses = [
  {
    id: 1,
    title: "Complete Web Development Bootcamp",
    instructor: "Sarah Mitchell",
    rating: 4.8,
    students: 15420,
    price: 297,
    originalPrice: 599,
    image: "/api/placeholder/300/200",
    category: "Development",
    level: "Beginner",
    duration: "42 hours",
  },
  {
    id: 2,
    title: "Python for Data Science",
    instructor: "Dr. Alan Rodriguez",
    rating: 4.7,
    students: 8932,
    price: 387,
    originalPrice: 799,
    image: "/api/placeholder/300/200",
    category: "Data Science",
    level: "Intermediate",
    duration: "38 hours",
  },
  {
    id: 3,
    title: "Modern UI/UX Design",
    instructor: "Jessica Park",
    rating: 4.9,
    students: 12067,
    price: 187,
    originalPrice: 399,
    image: "/api/placeholder/300/200",
    category: "Design",
    level: "Beginner",
    duration: "28 hours",
  },
  {
    id: 4,
    title: "Mobile App Development",
    instructor: "Kevin Liu",
    rating: 4.6,
    students: 6543,
    price: 347,
    originalPrice: 699,
    image: "/api/placeholder/300/200",
    category: "Mobile",
    level: "Intermediate",
    duration: "52 hours",
  },
];

const categories = [
  { name: "Web Development", icon: Code, courses: 1240, color: "blue" },
  { name: "Data Science", icon: Brain, courses: 856, color: "purple" },
  { name: "Design", icon: Palette, courses: 623, color: "pink" },
  {
    name: "Mobile Development",
    icon: Smartphone,
    courses: 445,
    color: "green",
  },
  {
    name: "Digital Marketing",
    icon: TrendingUp,
    courses: 789,
    color: "orange",
  },
  { name: "Business", icon: Globe, courses: 1156, color: "indigo" },
];

export default function HomePage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (status === "authenticated") {
      router.push("/courses");
    }
  }, [status, router]);

  if (status === "loading") {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-gray-900"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      {/* Navigation */}
      <nav className="border-b bg-white/95 backdrop-blur sticky top-0 z-50">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-8">
              <Link href="/" className="flex items-center gap-2">
                <span className="text-xl font-bold text-gray-900">
                  EduNetwork
                </span>
              </Link>
            </div>
            <div className="flex items-center gap-3 border-slate-900">
              <Link href="/auth/signin">
                <Button variant="ghost" size="sm">
                  Sign In
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="bg-gradient-to-r from-purple-600 via-blue-600 to-indigo-700 text-white">
        <div className="container mx-auto px-4 py-20">
          <div className="max-w-4xl mx-auto text-center">
            <h1 className="text-5xl md:text-6xl font-bold mb-6">
              Learn Without Limits
            </h1>
            <p className="text-xl md:text-2xl mb-8 text-blue-100">
              Start, switch, or advance your career with more than 5,000
              courses, Professional Certificates, and degrees from world-class
              universities and companies.
            </p>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            <div>
              <div className="text-3xl md:text-4xl font-bold text-gray-900 mb-2">
                57M+
              </div>
              <div className="text-gray-600">Learners</div>
            </div>
            <div>
              <div className="text-3xl md:text-4xl font-bold text-gray-900 mb-2">
                213K+
              </div>
              <div className="text-gray-600">Courses</div>
            </div>
            <div>
              <div className="text-3xl md:text-4xl font-bold text-gray-900 mb-2">
                75+
              </div>
              <div className="text-gray-600">Languages</div>
            </div>
            <div>
              <div className="text-3xl md:text-4xl font-bold text-gray-900 mb-2">
                773M+
              </div>
              <div className="text-gray-600">Course Enrollments</div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-8">
        <div className="container mx-auto">
          <div className="border-t border-gray-800 mt-2 pt-2 text-center text-gray-400">
            <p>&copy; 2024 EduNetwork. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
