import axios, { AxiosError } from 'axios';

const API_BASE_URL = 'http://localhost:3010';

export interface InterviewStep {
    id: number;
    interviewFlowId: number;
    interviewTypeId: number;
    name: string;
    orderIndex: number;
}

export interface InterviewFlow {
    id: number;
    description: string | null;
    interviewSteps: InterviewStep[];
}

export interface InterviewFlowResponse {
    positionName: string;
    interviewFlow: InterviewFlow;
}

export interface Candidate {
    id: number;
    fullName: string;
    currentInterviewStep: string;
    averageScore: number;
    applicationId: number;
}

export const getInterviewFlowByPosition = async (positionId: number): Promise<InterviewFlowResponse> => {
    try {
        const response = await axios.get(`${API_BASE_URL}/position/${positionId}/interviewflow`);
        // El backend devuelve { interviewFlow: { positionName, interviewFlow: {...} } }
        return response.data.interviewFlow || response.data;
    } catch (error: any) {
        throw new Error(`Error al obtener el flujo de entrevistas: ${error.response?.data?.message || error.message}`);
    }
};

export const getCandidatesByPosition = async (positionId: number): Promise<Candidate[]> => {
    try {
        const response = await axios.get(`${API_BASE_URL}/position/${positionId}/candidates`);
        return response.data;
    } catch (error: any) {
        throw new Error(`Error al obtener los candidatos: ${error.response?.data?.message || error.message}`);
    }
};

export const updateCandidateStage = async (
    candidateId: number,
    applicationId: number,
    interviewStepId: number
): Promise<any> => {
    try {
        const response = await axios.put(`${API_BASE_URL}/candidates/${candidateId}/stage`, {
            applicationId,
            currentInterviewStep: interviewStepId
        });
        return response.data;
    } catch (error: any) {
        throw new Error(`Error al actualizar la etapa del candidato: ${error.response?.data?.message || error.message}`);
    }
};
