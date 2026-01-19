import React from 'react';
import { Card } from 'react-bootstrap';
import { useDraggable } from '@dnd-kit/core';
import { CSS } from '@dnd-kit/utilities';
import type { Candidate } from '../services/positionService';

interface CandidateCardProps {
    candidate: Candidate;
}

const CandidateCard: React.FC<CandidateCardProps> = ({ candidate }) => {
    const {
        attributes,
        listeners,
        setNodeRef,
        transform,
        isDragging,
    } = useDraggable({
        id: `candidate-${candidate.id}`,
        data: {
            candidate,
        },
    });

    const style = {
        transform: CSS.Translate.toString(transform),
        opacity: isDragging ? 0.5 : 1,
        cursor: isDragging ? 'grabbing' : 'grab',
    };

    const renderScoreDots = (score: number) => {
        const dots = [];
        for (let i = 0; i < 5; i++) {
            dots.push(
                <span
                    key={i}
                    className={`rounded-circle d-inline-block me-1 ${
                        i < score ? 'bg-success' : 'bg-light border'
                    }`}
                    style={{
                        width: '12px',
                        height: '12px',
                    }}
                />
            );
        }
        return dots;
    };

    return (
        <div
            ref={setNodeRef}
            style={style}
            {...listeners}
            {...attributes}
        >
            <Card className="mb-3 shadow-sm" style={{ minHeight: '100px' }}>
                <Card.Body>
                    <Card.Title className="h6 mb-2">{candidate.fullName}</Card.Title>
                    <div className="d-flex align-items-center">
                        {renderScoreDots(Math.round(candidate.averageScore))}
                    </div>
                </Card.Body>
            </Card>
        </div>
    );
};

export default CandidateCard;
