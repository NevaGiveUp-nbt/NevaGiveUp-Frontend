"use client";

import React, { useState, useEffect, useRef } from "react";
import { Star, Globe, Clock } from "lucide-react";
import CourseBreadcrumb from "./components/CourseBreadcrumb";
import CourseWhatYouLearn from "./components/CourseWhatYouLearn";
import CourseQuickInfo from "./components/CourseQuickInfo";
import CourseContent from "./components/CourseContent";
import CourseDescription from "./components/CourseDescription";
import CourseRequirements from "./components/CourseRequirements";
import CourseResources from "./components/CourseResources";
import CourseInstructor from "./components/CourseInstructor";
import CourseReviews from "./components/course-review/CourseReviews";
import CourseRelated from "./components/CourseRelated";
import CoursePurchaseCard from "./components/CoursePurchaseCard";
import CourseStickyTopBar from "./components/CourseStickyTopBar";
import CoursePreviewModal from "./components/CoursePreviewModal";
import { useCourseBySlug } from "@/hooks/useCourse";
import { Loader2 } from "lucide-react";
import { usePreviewLesson } from "@/hooks/useLession";
import { useCreateOrder } from "@/hooks/useOrder";
import { useRouter } from "next/navigation";
import { useCreatePayment } from "@/hooks/usePayment";
import { toast } from "sonner";
import { useSession } from "next-auth/react";
import { CourseTypeSchema } from "@/types/generated-zod/schemas/enums/CourseType.schema";
import { useEnrollFreeCourse } from "@/hooks/useEnrollment";
import type { OrderType } from "@/types/generated-zod/schemas/models/Order.schema";
import { getCoursePricing } from "@/lib/utils";
import { addGuestItem } from "@/lib/guest-cart";
import { useAddCartItem } from "@/hooks/useCart";

export default function CourseDetail({ slug, isOwner, isAdmin }: { slug?: string, isOwner?: boolean | null, isAdmin?: boolean | null }) {
  const courseType = CourseTypeSchema.enum;
  const { data: course, isLoading, isError } = useCourseBySlug(slug);
  const [isStickyVisible, setIsStickyVisible] = useState(false);

  const [isVideoModalOpen, setIsVideoModalOpen] = useState(false);
  const [previewTitle, setPreviewTitle] = useState("");
  const [toastMessage, setToastMessage] = useState("");
  const { mutateAsync: createOrder, isPending: isCreatingOrder } = useCreateOrder();
  const { mutateAsync: createPayment, isPending: isCreatingPayment } = useCreatePayment();
  const { mutateAsync: enrollFreeCourse, isPending: isLoadingFreeCourse } = useEnrollFreeCourse();
  const isEnrolling = isLoadingFreeCourse || isCreatingOrder || isCreatingPayment;

  //cart
  const { mutate: addCartItem, isPending: isAddingToCart } = useAddCartItem();
  const router = useRouter();
  const heroRef = useRef<HTMLDivElement>(null);
  const enrollmentInFlight = useRef(false);
  const pendingOrder = useRef<{ courseId: string; order: OrderType } | null>(null);
  const { data: session, status } = useSession();
  useEffect(() => {
    const handleScroll = () => {
      if (heroRef.current) {
        const heroBottom = heroRef.current.getBoundingClientRect().bottom;
        setIsStickyVisible(heroBottom < 50);
      }
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);




  if (isLoading) return <div className="flex h-screen items-center justify-center"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>;
  if (isError || !course) return <div className="flex h-screen items-center justify-center text-red-500">Không tìm thấy khóa học!</div>;



  const handleEnroll = async () => {
    if (status !== "authenticated") {
      router.push(`/auth/login?callbackUrl=${encodeURIComponent(window.location.pathname)}`);
      return;
    }
    if (enrollmentInFlight.current) return;

    enrollmentInFlight.current = true;
    try {
      if (course.courseType === courseType.FREE) {
        await enrollFreeCourse(course.slug);
        router.push(`/learning/${course.slug}`);
        return;
      }

      const savedOrder = pendingOrder.current;
      const orderExpiresAt = savedOrder?.order.expiresAt;
      const canReuseOrder = savedOrder !== null
        && savedOrder.courseId === course.id
        && savedOrder.order.userId === session?.user.id
        && (orderExpiresAt == null || new Date(orderExpiresAt).getTime() > Date.now());
      const order = canReuseOrder ? savedOrder.order : await createOrder(course.id);
      if (!order) return;

      pendingOrder.current = { courseId: course.id, order };
      try {
        const payment = await createPayment(order.id);
        if (payment) {
          router.push(`/payment/${order.orderNumber}`);
        }
      } catch (error) {
        if (typeof error === "object" && error !== null && "statusCode" in error
          && (error.statusCode === 404 || error.statusCode === 409)) {
          pendingOrder.current = null;
        }
      }
    } catch {
      // The enrollment and order mutations already show their errors.
    } finally {
      enrollmentInFlight.current = false;
    }
  };

  const handleLearning = () => {
    if (!course.isEnrolled) {
      toast.error("Bạn chưa đăng ký học khóa học này!");
      return;
    }
    router.push(`/learning/${slug}`)
  }


  const addToCart = () => {
    if (status === 'loading' || isAddingToCart) {
      return;
    }
    //guest
    if (status === "unauthenticated") {
      try {
        const { finalPrice } = getCoursePricing(course.price, course.discount)

        const added = addGuestItem(course.id, finalPrice);

        if (added) {
          toast.success("Đã thêm khóa học vào giỏ hàng!")
        } else {
          toast.info("Khóa học đã có trong giỏ hàng!")
        }
      }
      catch {
        toast.error("Không thể lưu giỏ hàng trên trình duyệt này")
      }

      return;
    }

    //student
    if (!session?.user?.id || session.error) {
      toast.error("Phiên đăng nhập không hợp lệ, vui lòng đăng nhập lại")
      return;
    }

    addCartItem({ courseId: course.id, userId: session.user.id })
  }
  const shareCourse = () => {
    navigator.clipboard.writeText(window.location.href);
    toast.info("Đã sao chép đường dẫn khóa học!")
  };




  return (
    <div className="bg-background text-foreground antialiased min-h-screen flex flex-col selection:bg-primary selection:text-primary-foreground">

      {/* STICKY TOP BAR */}
      <CourseStickyTopBar
        isStickyVisible={isStickyVisible}
        course={course}
        handleEnroll={handleEnroll}
        handleLearning={handleLearning}
        isAdmin={isAdmin ?? false}
        isOwner={isOwner ?? false}
        onEditCourse={() => router.push(`/instructor/courses/${course.id}`)}
        onManageCourse={() => router.push(`/admin/courses`)}
      />

      <main className="flex-1 container mx-auto px-6 md:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">

          {/* LEFT COLUMN: MAIN CONTENT */}
          <div className="lg:col-span-8 space-y-8">

            {/* HERO HEADER */}
            <div ref={heroRef} id="course-hero-header" className="space-y-4">
              <CourseBreadcrumb title={course.title} />

              <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-foreground tracking-tight leading-tight">
                {course.title}
              </h1>

              <div className="flex flex-wrap items-center gap-y-2 gap-x-4 text-sm text-muted-foreground pt-1">
                <div className="flex items-center gap-1.5">
                  <span className="font-bold text-foreground text-base">{course.averageRating || 0}</span>
                  <div className="flex text-foreground">
                    <Star className="w-4 h-4 fill-current" />
                    <Star className="w-4 h-4 fill-current" />
                    <Star className="w-4 h-4 fill-current" />
                    <Star className="w-4 h-4 fill-current" />
                    <Star className="w-4 h-4 fill-current" />
                  </div>
                  <a href="#reviews" className="text-muted-foreground underline font-medium hover:text-foreground">
                    ({course.reviewCount || 0} đánh giá)
                  </a>
                </div>
                <span className="text-border">|</span>
                <div className="flex items-center gap-1 text-muted-foreground">
                  <Clock className="w-4 h-4 text-muted-foreground" />
                  <span>Lần cập nhật gần nhất {new Date(course.updatedAt).toLocaleDateString()}</span>
                </div>
              </div>
            </div>

            {/* WHAT YOU'LL LEARN */}
            <CourseWhatYouLearn learningOutcomes={course.courseDescription?.learningOutcomes} />

            {/* QUICK INFO */}
            <CourseQuickInfo instructorName={course.instructor?.name} totalLessons={course.totalLessons} studentCount={course.studentCount} level={course.level} />

            {/* COURSE CONTENT */}
            <CourseContent
              sections={course.sections}
              totalLessons={course.totalLessons}
              totalDuration={course.totalDuration}
              slug={course.slug}
            />

            {/* DESCRIPTION */}
            <CourseDescription introduction={course.courseDescription?.introduction} />

            {/* REQUIREMENTS */}
            <CourseRequirements requirements={course.courseDescription?.requirements} />

            {/* RESOURCES */}
            <CourseResources resources={course.courseDescription?.resources} />

            {/* INSTRUCTOR */}
            <CourseInstructor instructor={course.instructor} />

            {/* RATINGS & REVIEWS */}
            <CourseReviews slug={course.slug} />

            {/* RELATED COURSES */}
            <CourseRelated slug={course.slug} />

          </div>

          {/* RIGHT COLUMN: STICKY PURCHASE CARD */}
          <CoursePurchaseCard
            isEnrolling={isEnrolling}
            isStickyVisible={isStickyVisible}
            price={course.price}
            discount={course.discount}
            courseType={course.courseType}
            thumbnail={course.thumbnail}
            totalDuration={course.totalDuration}
            handleEnroll={handleEnroll}
            handleLearning={handleLearning}
            addToCart={addToCart}
            shareCourse={shareCourse}
            isEnrolled={course.isEnrolled}
            isOwner={isOwner ?? false}
            isAdmin={isAdmin ?? false}
            onEditCourse={() => router.push(`/instructor/courses/${course.id}`)}
            onViewStats={() => router.push(`/instructor/courses/${course.id}/stats`)}
            onManageCourse={() => router.push(`/admin/courses`)}
            isAddingToCart={isAddingToCart || status === "loading"}
          />

        </div>
      </main>



      {/* TOAST NOTIFICATION - temporarily disabled */}
      {/* {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 flex px-4 py-3 rounded-xl bg-foreground text-background shadow-xl text-sm font-medium items-center gap-3 transition-all duration-300">
          <CheckCircle2 className="w-5 h-5 text-emerald-400" />
          <span>{toastMessage}</span>
        </div>
      )} */}
    </div>
  );
}
