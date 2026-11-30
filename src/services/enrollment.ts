import axiosClient from '../lib/axiosClient';

export const EnrollmentService = {
    enrollFreeCourse: async (slug: string) => {
        try {
            const response = await axiosClient.post(`/enrollment/course/${slug}`);
            return response.data;
        } catch (error: any) {
            throw new Error(error.message)
        }
    }
}