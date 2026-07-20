/* ============================================================
   DroosOnline – API Layer (api.js)
   Handles all HTTP communication with the backend
   ============================================================ */

const API_BASE = '';


const TokenStore = {
    get() { return localStorage.getItem('dropos_token'); },
    set(token) { localStorage.setItem('dropos_token', token); },
    remove() { localStorage.removeItem('dropos_token'); },
    exists() { return !!this.get(); }
};

// ─── Core Fetch Wrapper ─────────────────────────────────────
/**
 * Makes an authenticated (or public) API request.
 * @param {string} endpoint - API path e.g. '/api/Auth/me'
 * @param {object} options  - fetch options override
 * @param {boolean} auth    - include Authorization header?
 * @returns {Promise<any>}
 */
async function apiRequest(endpoint, options = {}, auth = true) {
    const isFormData = options.body instanceof FormData;
    const headers = {
        ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
        ...options.headers,
    };

    if (auth && TokenStore.exists()) {
        headers['Authorization'] = `Bearer ${TokenStore.get()}`;
    }

    const config = {
        ...options,
        headers,
    };



    try {
        const response = await fetch(`${API_BASE}${endpoint}`, config);

      
        if (response.status === 401) {
            TokenStore.remove();
            window.dispatchEvent(new CustomEvent('auth:logout'));
            throw new ApiError('Session expired. Please log in again.', 401);
        }

        
        let data;
        const contentType = response.headers.get('Content-Type') || '';
        if (contentType.includes('application/json')) {
            data = await response.json();
        } else {
            data = await response.text();
        }

        if (!response.ok) {
            const message =
                (data && (data.message || data.title || data.errors)) ||
                `Request failed with status ${response.status}`;
            throw new ApiError(
                typeof message === 'object' ? JSON.stringify(message) : message,
                response.status
            );
        }

        return data;
    } catch (err) {
        if (err instanceof ApiError) throw err;
      
        throw new ApiError('Network error. Please check your connection.', 0);
    }
}


class ApiError extends Error {
    constructor(message, status) {
        super(message);
        this.name = 'ApiError';
        this.status = status;
    }
}


const api = {
    get(endpoint, auth = true) {
        return apiRequest(endpoint, { method: 'GET' }, auth);
    },

    post(endpoint, body, auth = true) {
        return apiRequest(endpoint, {
            method: 'POST',

            ...(body !== null && body !== undefined
                ? { body: JSON.stringify(body) }
                : {}),
        }, auth);
    },

    put(endpoint, body, auth = true) {
        return apiRequest(endpoint, {
            method: 'PUT',
            body: JSON.stringify(body),
        }, auth);
    },

    delete(endpoint, auth = true) {
        return apiRequest(endpoint, { method: 'DELETE' }, auth);
    },

    
    upload(endpoint, formData, auth = true) {
        const headers = {};
        if (auth && TokenStore.exists()) {
            headers['Authorization'] = `Bearer ${TokenStore.get()}`;
        }
        return apiRequest(endpoint, {
            method: 'POST',
            body: formData,
            headers, 
        }, false); 
    },
};



// ─── API Modules ─────────────────────────────────────────────

/** AUTH endpoints */
const AuthAPI = {
    register: (data) => api.post('/api/Auth/register', data, false),
    login: (data) => api.post('/api/Auth/login', data, false),
    me: () => api.get('/api/Auth/me'),
    forgotPassword: (data) =>
        api.post('/api/Auth/forgot-password', data, false),

    resetPassword: (data) =>
        api.post('/api/Auth/reset-password', data, false),

};

/** COURSES endpoints */
const CoursesAPI = {
    publicCatalog: () => api.get('/api/Courses/public-catalog', false),
    uploadThumbnail: (courseId, formData) => api.upload(`/api/Courses/${courseId}/upload-thumbnail`, formData),
    fullContent: async (courseId) => {
        const data = await api.get(`/api/Courses/${courseId}/full-content`);
        if (data?.course) {
            return {
                ...data.course,
                lessons: data.lessons || [],

            };
        }
        return data;
    },

    
    enroll: (courseId) => api.post(`/api/Enrollments?courseId=${courseId}`, null),

    myProgress: (courseId) => api.get(`/api/Courses/students/progress/${courseId}`),
    completeLesson: (lessonId) => api.post(`/api/Courses/students/complete-lesson/${lessonId}`, {}),
    teacherMyCourses: () => api.get('/api/Courses/Teacher/my-courses'),
    teacherStudents: (courseId) => api.get(`/api/Courses/Teacher/course/${courseId}/students`),
};



CoursesAPI.studentProgress = (courseId) =>
    api.get(`/api/Courses/students/progress/${courseId}`);



const EnrollmentsAPI = {
   
    enroll: (courseId) => api.post(`/api/Enrollments?courseId=${courseId}`, null),
    myCourses: () => api.get('/api/Enrollments/my-courses'),
};

/** LESSONS endpoints */
const LessonsAPI = {
    byCourse: (courseId) => api.get(`/api/Lessons/course/${courseId}`),
    create: (data) => api.post('/api/Lessons/create-lesson', data),
    createSimple: (data) => api.post('/api/Lessons', data),
    delete: (lessonId) => api.delete(`/api/Lessons/${lessonId}`), 
};

const ResourcesAPI = {
    byLesson: (lessonId) => api.get(`/api/LessonResources/lesson/${lessonId}`),
    create: (data) => api.post('/api/LessonResources', data),
    upload: (lessonId, formData) => api.upload(`/api/LessonResources/upload-resource/${lessonId}`, formData),
    delete: (resourceId) => api.delete(`/api/LessonResources/${resourceId}`), 
};

/** RECORDED LESSONS */
const RecordedAPI = {
    byLesson: async (lessonId) => {
        try {
            return await api.get(`/api/RecordedLessons/${lessonId}`);
        } catch (err) {
            if (err?.status === 404) return null;
            throw err;
        }
    },
    create: (data) => api.post('/api/RecordedLessons', data),
    uploadVideo: (lessonId, formData) =>
        api.upload(`/api/RecordedLessons/upload-video/${lessonId}`, formData),
};

/** QUIZZES */
const QuizzesAPI = {
    full: (quizId) => api.get(`/api/Quizzes/${quizId}/full`),
    create: (data) => api.post('/api/Quizzes/create-quiz', data),
    submit: (quizId, data) => api.post(`/api/Quizzes/${quizId}/submit`, data),
    generateAI: (lessonId) => api.post(`/api/Quizzes/${lessonId}/generate-ai-quiz`, {}),
};

/** QUIZ QUESTIONS */
const QuizQuestionsAPI = {
    create: (data) => api.post('/api/QuizQuestions', data),
};

/** QUIZ ANSWERS */
const QuizAnswersAPI = {
    create: (data) => api.post('/api/QuizAnswers', data),
};

/** QUIZ ATTEMPTS */
const QuizAttemptsAPI = {
    submit: (data) => api.post('/api/QuizAttempts', data),
};

/** ASSIGNMENTS */
const AssignmentsAPI = {
    submit: (assignmentId, formData) => api.upload(`/api/Assignments/submit-assignment/${assignmentId}`, formData),
    byLesson: (lessonId) => api.get(`/api/Assignments/lesson/${lessonId}`),
    create: (data) => api.post('/api/Assignments', data),
};

/** STUDENTS */
const StudentsAPI = {
    myCourses: () => api.get('/api/Students/my-courses'),
};

// ─── Expose to global scope ───────────────────────────────────
window.TokenStore = TokenStore;
window.ApiError = ApiError;
window.api = api;
window.AuthAPI = AuthAPI;
window.CoursesAPI = CoursesAPI;
window.EnrollmentsAPI = EnrollmentsAPI;
window.LessonsAPI = LessonsAPI;
window.ResourcesAPI = ResourcesAPI;
window.RecordedAPI = RecordedAPI;
window.QuizzesAPI = QuizzesAPI;
window.QuizQuestionsAPI = QuizQuestionsAPI;
window.QuizAnswersAPI = QuizAnswersAPI;
window.QuizAttemptsAPI = QuizAttemptsAPI;
window.AssignmentsAPI = AssignmentsAPI;
window.StudentsAPI = StudentsAPI;