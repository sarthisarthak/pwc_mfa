"use client";

import { useSession, signOut } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import {
  LogOut,
  Clock,
  Users,
  Star,
  BookOpen,
  Code,
  Database,
  Palette,
  Brain,
  Globe,
  Smartphone,
  Shield,
} from "lucide-react";

const courses = [
  {
    id: 1,
    title: "Complete Web Development Bootcamp",
    description:
      "Learn everything you need to become a full-stack developer. We'll cover HTML, CSS, JavaScript, React, Node.js, and databases. Perfect for beginners who want to change careers!",
    instructor: "Sarah Mitchell",
    duration: "14 weeks",
    students: 2341,
    rating: 4.8,
    price: "$297",
    category: "Development",
    level: "Beginner",
    icon: Code,
    color: "blue",
  },
  {
    id: 2,
    title: "Python for Data Analysis",
    description:
      "Dive deep into data science with Python. You'll work with real datasets and learn pandas, matplotlib, and scikit-learn through hands-on projects that mirror industry work.",
    instructor: "Dr. Alan Rodriguez",
    duration: "10 weeks",
    students: 1876,
    rating: 4.7,
    price: "$387",
    category: "Data Science",
    level: "Intermediate",
    icon: Brain,
    color: "purple",
  },
  {
    id: 3,
    title: "Modern UI Design with Figma",
    description:
      "Transform your design skills from zero to professional level. Learn typography, color theory, user psychology, and how to create interfaces people actually want to use.",
    instructor: "Jessica Park",
    duration: "8 weeks",
    students: 2943,
    rating: 4.9,
    price: "$187",
    category: "Design",
    level: "Beginner",
    icon: Palette,
    color: "pink",
  },
  {
    id: 4,
    title: "Database Management Essentials",
    description:
      "Master the backbone of every application. From SQL basics to advanced optimization techniques, you'll learn how to design, query, and maintain databases that scale.",
    instructor: "Marcus Thompson",
    duration: "12 weeks",
    students: 1523,
    rating: 4.6,
    price: "$267",
    category: "Database",
    level: "Intermediate",
    icon: Database,
    color: "green",
  },
  {
    id: 5,
    title: "Digital Marketing That Actually Works",
    description:
      "Stop wasting money on ads that don't convert. Learn proven strategies for SEO, social media, email marketing, and content creation that drive real business results.",
    instructor: "Amanda Chen",
    duration: "6 weeks",
    students: 3847,
    rating: 4.5,
    price: "$167",
    category: "Marketing",
    level: "Beginner",
    icon: Globe,
    color: "orange",
  },
  {
    id: 6,
    title: "Build Apps for iOS & Android",
    description:
      "Create mobile apps that users love. We'll build 3 complete apps together using React Native, covering everything from design to app store deployment.",
    instructor: "Kevin Liu",
    duration: "16 weeks",
    students: 1965,
    rating: 4.8,
    price: "$347",
    category: "Mobile",
    level: "Intermediate",
    icon: Smartphone,
    color: "indigo",
  },
  {
    id: 7,
    title: "Cybersecurity for Everyone",
    description:
      "Protect yourself and your business from cyber threats. Learn ethical hacking techniques, security auditing, and how to think like both an attacker and defender.",
    instructor: "Diana Foster",
    duration: "11 weeks",
    students: 1432,
    rating: 4.7,
    price: "$297",
    category: "Security",
    level: "Intermediate",
    icon: Shield,
    color: "red",
  },
  {
    id: 8,
    title: "Write Documentation People Read",
    description:
      "Turn complex technical concepts into clear, helpful guides. Whether you're documenting APIs or writing user manuals, you'll learn to communicate effectively.",
    instructor: "Tom Bradley",
    duration: "5 weeks",
    students: 864,
    rating: 4.4,
    price: "$127",
    category: "Writing",
    level: "Beginner",
    icon: BookOpen,
    color: "teal",
  },
];

const getColorClasses = (color) => {
  const colorMap = {
    blue: "border-blue-200 bg-blue-50 text-blue-600",
    purple: "border-purple-200 bg-purple-50 text-purple-600",
    pink: "border-pink-200 bg-pink-50 text-pink-600",
    green: "border-green-200 bg-green-50 text-green-600",
    orange: "border-orange-200 bg-orange-50 text-orange-600",
    indigo: "border-indigo-200 bg-indigo-50 text-indigo-600",
    red: "border-red-200 bg-red-50 text-red-600",
    teal: "border-teal-200 bg-teal-50 text-teal-600",
  };
  return colorMap[color] || colorMap.blue;
};

export default function CoursesPage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/auth/signin");
    }
  }, [status, router]);

  if (status === "loading") {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-gray-900"></div>
      </div>
    );
  }

  if (!session) {
    return null;
  }

  const handleSignOut = () => {
    signOut({ callbackUrl: "/" });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              Our Course Catalog
            </h1>
            <p className="text-muted-foreground mt-1">
              Find the perfect course to advance your career
            </p>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <Avatar className="w-8 h-8">
                <AvatarImage src={session.user?.image || ""} />
                <AvatarFallback>
                  {session.user?.name?.charAt(0) || "U"}
                </AvatarFallback>
              </Avatar>
              <span className="text-sm font-medium">{session.user?.name}</span>
            </div>
            <div className="text-center">
              <Link href="/settings/security">
                <Button variant="outline" size="sm" className="w-full">
                  <Shield className="w-4 h-4 mr-2" />
                  Manage 2FA
                </Button>
              </Link>
            </div>
            <Button onClick={handleSignOut} variant="outline">
              <LogOut className="w-4 h-4 mr-2" />
              Sign Out
            </Button>
          </div>
        </div>

        {/* Courses Grid */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {courses.map((course) => {
            const IconComponent = course.icon;
            return (
              <Card
                key={course.id}
                className="hover:shadow-lg transition-shadow duration-200"
              >
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div
                      className={`p-2 rounded-lg border ${getColorClasses(
                        course.color
                      )}`}
                    >
                      <IconComponent className="w-6 h-6" />
                    </div>
                    <Badge variant="outline">{course.level}</Badge>
                  </div>
                  <CardTitle className="text-lg leading-tight">
                    {course.title}
                  </CardTitle>
                  <CardDescription className="text-sm line-clamp-3">
                    {course.description}
                  </CardDescription>
                </CardHeader>
                <CardContent className="pt-0">
                  <div className="space-y-3">
                    <div className="flex items-center text-sm text-muted-foreground">
                      <Users className="w-4 h-4 mr-1" />
                      <span className="mr-3">
                        {course.students.toLocaleString()}
                      </span>
                      <Clock className="w-4 h-4 mr-1" />
                      <span>{course.duration}</span>
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="flex items-center">
                        <Star className="w-4 h-4 text-yellow-500 mr-1" />
                        <span className="text-sm font-medium">
                          {course.rating}
                        </span>
                      </div>
                      <span className="text-lg font-bold text-primary">
                        {course.price}
                      </span>
                    </div>

                    <div className="text-sm text-muted-foreground">
                      <strong>Instructor:</strong> {course.instructor}
                    </div>

                    <Button className="w-full mt-4">Join Course</Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </div>
  );
}
