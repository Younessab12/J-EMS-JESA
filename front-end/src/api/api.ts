import axios from "axios";
// import env from "../env";
import getAccessToken from "@/auth/getAccessToken";
import {msalInstance} from "@/main"






const baseURL = import.meta.env.VITE_API_BASE_URL;
const timeout = 30 * 1000;
const defaultHeaders = {
    "Content-Type": "application/json",
};


// export const apiClient = axios.create({
//   baseURL: env.API_URL,
// });


export const apiClient = axios.create({
    baseURL,
    timeout,
    headers: defaultHeaders,
});

apiClient.interceptors.request.use(
    async (config) => {
        try {
            const token = await getAccessToken(msalInstance); // <-- call function here
            if (token) {
                config.headers["Authorization"] = `Bearer ${token}`;
            } else {
                console.warn(
                    "⚠️ No token available. Request will proceed without Authorization header."
                );
                // navigate
            }
            return config;
        } catch (error) {
            console.error("❌ Token acquisition failed:", error);
            return Promise.reject(error);
        }
    },
    (error) => {
        console.error("❌ Request preparation failed:", error);
        return Promise.reject(error);
    }
);




const API_PROJECT_PREFIX = '/projects'

export const getModularSystems= async() => {
  const response = await apiClient.get<any[]>('/modular_systems/');
  return response.data;
}

export const getProjects = async (filters?: any) => {
  const response = await apiClient.get<any[]>(API_PROJECT_PREFIX + '/', { params: filters });
  return response.data;
}
export function createProject(data: any) {
  return apiClient.post("projects/", data);
}

export const updateProject = async ({ id, data }: { id: number; data:Partial<any> }) => {
  const response = await apiClient.put(`projects/${id}/`, data);
  return response.data;
};

export const getProjectParameters = async (projectId: number) => {
    const response = await apiClient.get<any>(`project_parameters/project/${projectId}/`);
    return response.data;
};


export async function updateProjectParameters({parameterId, data}: {parameterId: number, data: any}) {
  const response = await apiClient.put(`project_parameters/${parameterId}/`, data);
  return response.data;
}

export async function getJobs() {
    const response = await apiClient.get<any[]>('/design_jobs/');
    return response.data;
}

export async function getJobDetails(jobId: string) {
    const response = await apiClient.get<any>(`/design_jobs/${jobId}/`);
    return response.data;
}

export async function createJob(data: any) {
    const response = await apiClient.post('/design_jobs/', data);
    return response.data;
}

export async function getAPSAccessToken() {
    const response = await apiClient.get('/aps/aps_token');
    return response.data;
}


export async function getDownloadUrl(urnEncoded: string) {
    const response = await apiClient.get(`/aps/aps_designs/${urnEncoded}/`);
    return response.data;
}


export async function getNotifications(){
    const response = await apiClient.get("/notifications")
    return response.data
}

export async function updateNotificationStatus(id:number){
    const response = await apiClient.put(`/notifications/${id}/mark_read/`)
    return response.data
}

export async function updateAllNotificationStatus(){
    const response = await apiClient.put(`/notifications/mark_all_read`)
    return response.data
}
