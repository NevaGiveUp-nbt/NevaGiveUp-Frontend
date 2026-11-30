import { EnrollmentService } from "@/services/enrollment";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";


export function useEnrollFreeCourse() {
    const queryClient = useQueryClient();
    const mutationInfo = useMutation({
        mutationFn: (slug: string) => EnrollmentService.enrollFreeCourse(slug),
        onSuccess: async (_result, slug) => {
            await queryClient.invalidateQueries({
                queryKey: ['courses', slug]
            });
            toast.success("Đăng ký khóa học thành công");
        },
        onError: (error) => {
            toast.error(error.message);
        },
    });
    return mutationInfo;
}
