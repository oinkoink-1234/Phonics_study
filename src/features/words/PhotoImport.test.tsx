import { fireEvent,render,screen,waitFor } from '@testing-library/react';
import { it,expect,vi } from 'vitest';
import PhotoImport from './PhotoImport';
vi.mock('../../services/ocr',()=>({recognizePhoto:vi.fn().mockResolvedValue(['cat','sun'])}));
it('선택한 OCR 후보만 부모 확인 뒤 저장한다',async()=>{URL.createObjectURL=vi.fn(()=> 'blob:test');URL.revokeObjectURL=vi.fn();const save=vi.fn().mockResolvedValue(undefined);render(<PhotoImport onSave={save}/>);fireEvent.change(screen.getByLabelText('앨범 / 파일 선택'),{target:{files:[new File(['image'],'page.png',{type:'image/png'})]}});await screen.findByLabelText('cat 선택');fireEvent.click(screen.getByLabelText('cat 선택'));fireEvent.click(screen.getByRole('button',{name:'선택한 단어 저장'}));await waitFor(()=>expect(save).toHaveBeenCalledWith([expect.objectContaining({english:'cat'})]));});
