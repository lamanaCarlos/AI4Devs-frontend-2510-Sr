import React from 'react';
import { Card } from 'react-bootstrap';
import { useDroppable } from '@dnd-kit/core';
import CandidateCard from './CandidateCard';
import type { Candidate, InterviewStep } from '../services/positionService';

interface KanbanColumnProps {
    step: InterviewStep;
    candidates: Candidate[];
}

const KanbanColumn: React.FC<KanbanColumnProps> = ({ step, candidates }) => {
    const { setNodeRef, isOver } = useDroppable({
        id: `step-${step.id}`,
        data: {
            step,
        },
    });

    return (
        <div className="col-12 col-md-6 col-lg-3 mb-4">
            <Card
                ref={setNodeRef}
                className={`h-100 ${isOver ? 'border-primary border-3' : ''}`}
                style={{
                    backgroundColor: isOver ? '#f0f8ff' : '#f8f9fa',
                    minHeight: '400px',
                }}
            >
                <Card.Header className="bg-white">
                    <h5 className="mb-0 text-center">{step.name}</h5>
                </Card.Header>
                <Card.Body className="overflow-auto" style={{ maxHeight: '600px' }}>
                    {candidates.length === 0 ? (
                        <div className="text-center text-muted py-4">
                            <p className="mb-0">No hay candidatos</p>
                        </div>
                    ) : (
                        candidates.map((candidate) => (
                            <CandidateCard key={candidate.id} candidate={candidate} />
                        ))
                    )}
                </Card.Body>
            </Card>
        </div>
    );
};

export default KanbanColumn;
