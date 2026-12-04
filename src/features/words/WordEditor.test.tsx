import { fireEvent,render,screen,waitFor } from '@testing-library/react';
import { it,expect,vi } from 'vitest';
import WordEditor,{createDraft} from './WordEditor';
it('뜻을 수정하고 저장한다',async()=>{const save=vi.fn().mockResolvedValue(undefined);render(<WordEditor initial={createDraft('cat')} onSave={save} onCancel={()=>{}}/>);fireEvent.change(screen.getByLabelText('한글 뜻'),{target:{value:'야옹이'}});fireEvent.click(screen.getByRole('button',{name:'저장'}));await waitFor(()=>expect(save).toHaveBeenCalledWith(expect.objectContaining({meaningKo:'야옹이'})));});
