import { fireEvent,render,screen } from '@testing-library/react';
import { it,expect,vi } from 'vitest';
import StudyCard from './StudyCard';
import { createDraft } from '../words/WordEditor';
it('뜻을 숨겼다가 보여주며 음소가 없으면 버튼을 비활성화한다',()=>{const rate=vi.fn();render(<StudyCard word={createDraft('cat')} rated={false} onRate={rate}/>);expect(screen.queryByText('고양이')).not.toBeInTheDocument();fireEvent.click(screen.getByRole('button',{name:'뜻 보기 ↻'}));expect(screen.getByText('고양이')).toBeVisible();expect(screen.getByRole('button',{name:'c /k/ 음소 녹음 준비 중'})).toBeDisabled();fireEvent.click(screen.getByRole('button',{name:'✓ 기억나요'}));expect(rate).toHaveBeenCalledWith('known');});
