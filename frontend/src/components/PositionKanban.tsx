import React, { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Container, Row, Spinner, Alert, Button } from 'react-bootstrap';
import { DndContext, DragEndEvent, DragOverlay, DragStartEvent, closestCorners } from '@dnd-kit/core';
import { ArrowLeft } from 'react-bootstrap-icons';
import KanbanColumn from './KanbanColumn';
import CandidateCard from './CandidateCard';
import {
    getInterviewFlowByPosition,
    getCandidatesByPosition,
    updateCandidateStage,
    type InterviewFlowResponse,
    type Candidate,
    type InterviewStep,
} from '../services/positionService';

const PositionKanban: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const positionId = id ? parseInt(id, 10) : null;

    const [interviewFlowData, setInterviewFlowData] = useState<InterviewFlowResponse | null>(null);
    const [candidates, setCandidates] = useState<Candidate[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);
    const [activeCandidate, setActiveCandidate] = useState<Candidate | null>(null);
    const [isUpdating, setIsUpdating] = useState<boolean>(false);

    // Mapeo de nombre de fase a ID
    const stepNameToIdMap = useMemo(() => {
        if (!interviewFlowData) return new Map<string, number>();
        const map = new Map<string, number>();
        interviewFlowData.interviewFlow.interviewSteps.forEach((step) => {
            map.set(step.name, step.id);
        });
        return map;
    }, [interviewFlowData]);

    // Ordenar los steps por orderIndex
    const sortedSteps = useMemo(() => {
        if (!interviewFlowData) return [];
        return [...interviewFlowData.interviewFlow.interviewSteps].sort(
            (a, b) => a.orderIndex - b.orderIndex
        );
    }, [interviewFlowData]);

    // Agrupar candidatos por fase
    const candidatesByStep = useMemo(() => {
        const grouped = new Map<number, Candidate[]>();
        sortedSteps.forEach((step) => {
            grouped.set(step.id, []);
        });
        candidates.forEach((candidate) => {
            const stepId = stepNameToIdMap.get(candidate.currentInterviewStep);
            if (stepId !== undefined) {
                const stepCandidates = grouped.get(stepId) || [];
                stepCandidates.push(candidate);
                grouped.set(stepId, stepCandidates);
            }
        });
        return grouped;
    }, [candidates, sortedSteps, stepNameToIdMap]);

    useEffect(() => {
        const loadData = async () => {
            if (!positionId) {
                setError('ID de posición inválido');
                setLoading(false);
                return;
            }

            try {
                setLoading(true);
                setError(null);

                const [flowData, candidatesData] = await Promise.all([
                    getInterviewFlowByPosition(positionId),
                    getCandidatesByPosition(positionId),
                ]);

                setInterviewFlowData(flowData);
                setCandidates(candidatesData);
            } catch (err: any) {
                setError(err.message || 'Error al cargar los datos');
            } finally {
                setLoading(false);
            }
        };

        loadData();
    }, [positionId]);

    const handleDragStart = (event: DragStartEvent) => {
        const { active } = event;
        const candidateId = active.id.toString().replace('candidate-', '');
        const candidate = candidates.find((c) => c.id.toString() === candidateId);
        setActiveCandidate(candidate || null);
    };

    const handleDragEnd = async (event: DragEndEvent) => {
        const { active, over } = event;
        setActiveCandidate(null);

        if (!over || !interviewFlowData) {
            return;
        }

        const candidateId = active.id.toString().replace('candidate-', '');
        const candidate = candidates.find((c) => c.id.toString() === candidateId);

        if (!candidate) {
            return;
        }

        const targetStepId = over.id.toString().replace('step-', '');
        const targetStepIdNumber = parseInt(targetStepId, 10);

        // Si el candidato ya está en esa fase, no hacer nada
        const currentStepId = stepNameToIdMap.get(candidate.currentInterviewStep);
        if (currentStepId === targetStepIdNumber) {
            return;
        }

        // Optimistic update
        const updatedCandidates = candidates.map((c) =>
            c.id === candidate.id
                ? { ...c, currentInterviewStep: sortedSteps.find((s) => s.id === targetStepIdNumber)?.name || c.currentInterviewStep }
                : c
        );
        setCandidates(updatedCandidates);
        setIsUpdating(true);

        try {
            await updateCandidateStage(candidate.id, candidate.applicationId, targetStepIdNumber);
        } catch (err: any) {
            // Revertir en caso de error
            setCandidates(candidates);
            setError(err.message || 'Error al actualizar la etapa del candidato');
            setTimeout(() => setError(null), 5000);
        } finally {
            setIsUpdating(false);
        }
    };

    if (loading) {
        return (
            <Container className="mt-5 text-center">
                <Spinner animation="border" role="status">
                    <span className="visually-hidden">Cargando...</span>
                </Spinner>
            </Container>
        );
    }

    if (error && !interviewFlowData) {
        return (
            <Container className="mt-5">
                <Alert variant="danger">{error}</Alert>
                <Button variant="secondary" onClick={() => navigate('/positions')}>
                    Volver a Posiciones
                </Button>
            </Container>
        );
    }

    if (!interviewFlowData) {
        return (
            <Container className="mt-5">
                <Alert variant="warning">No se encontró información de la posición</Alert>
            </Container>
        );
    }

    return (
        <Container fluid className="mt-4">
            <div className="d-flex align-items-center mb-4">
                <Button
                    variant="link"
                    className="p-0 me-3"
                    onClick={() => navigate('/positions')}
                    style={{ textDecoration: 'none' }}
                >
                    <ArrowLeft size={24} />
                </Button>
                <h2 className="mb-0">{interviewFlowData.positionName}</h2>
            </div>

            {error && (
                <Alert variant="danger" dismissible onClose={() => setError(null)}>
                    {error}
                </Alert>
            )}

            <DndContext
                collisionDetection={closestCorners}
                onDragStart={handleDragStart}
                onDragEnd={handleDragEnd}
            >
                <Row>
                    {sortedSteps.map((step) => (
                        <KanbanColumn
                            key={step.id}
                            step={step}
                            candidates={candidatesByStep.get(step.id) || []}
                        />
                    ))}
                </Row>
                <DragOverlay>
                    {activeCandidate ? (
                        <div style={{ opacity: 0.5 }}>
                            <CandidateCard candidate={activeCandidate} />
                        </div>
                    ) : null}
                </DragOverlay>
            </DndContext>

            {isUpdating && (
                <div className="position-fixed bottom-0 end-0 p-3">
                    <div className="bg-info text-white p-2 rounded">
                        Actualizando...
                    </div>
                </div>
            )}
        </Container>
    );
};

export default PositionKanban;
