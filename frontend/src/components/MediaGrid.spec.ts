import { describe, it, expect } from 'vitest';
import { mount } from '@vue/test-utils';
import MediaGrid from './MediaGrid.vue';
import type { MediaQueryResponseDto } from '@/api/client.schemas';

describe('MediaGrid', () => {
  const mockFiles: MediaQueryResponseDto[] = [
    {
      id: 'file-1',
      title: 'Test Image 1',
      isOwner: true,
      ownerEmail: 'test@example.com',
      file: {
        fileId: 'file-id-1',
        fileKey: 'key-1',
        fileName: 'test1.png',
        fileMimetype: 'image/png',
        fileSize: 1234,
        presignedUrl: 'https://example.com/image1.png',
      },
    },
    {
      id: 'file-2',
      title: 'Test Image 2',
      isOwner: false,
      ownerEmail: 'other@example.com',
      file: {
        fileId: 'file-id-2',
        fileKey: 'key-2',
        fileName: 'test2.png',
        fileMimetype: 'image/png',
        fileSize: 5678,
        presignedUrl: 'https://example.com/image2.png',
      },
    },
  ];

  const defaultProps = {
    files: mockFiles,
    selectedFileIds: new Set<string>(),
    title: 'Test Grid',
    isLoading: false,
  };

  it('renders title correctly', () => {
    const wrapper = mount(MediaGrid, {
      props: defaultProps,
    });

    expect(wrapper.text()).toContain('Test Grid');
  });

  it('renders all files', () => {
    const wrapper = mount(MediaGrid, {
      props: defaultProps,
    });

    const fileCards = wrapper.findAllComponents({ name: 'FileCard' });
    expect(fileCards).toHaveLength(2);
  });

  it('shows loading state when isLoading is true', () => {
    const wrapper = mount(MediaGrid, {
      props: {
        ...defaultProps,
        isLoading: true,
      },
    });

    expect(wrapper.text()).toContain('Ładowanie');
  });

  it('shows empty message when no files', () => {
    const wrapper = mount(MediaGrid, {
      props: {
        ...defaultProps,
        files: [],
      },
    });

    expect(wrapper.text()).toContain('Brak plików');
  });

  it('emits select event when file is selected', async () => {
    const wrapper = mount(MediaGrid, {
      props: defaultProps,
    });

    const fileCard = wrapper.findComponent({ name: 'FileCard' });
    await fileCard.vm.$emit('select', true);

    expect(wrapper.emitted('select')).toBeTruthy();
    expect(wrapper.emitted('select')?.[0]).toEqual(['file-1', true]);
  });

  it('emits download event when file download is triggered', async () => {
    const wrapper = mount(MediaGrid, {
      props: defaultProps,
    });

    const fileCard = wrapper.findComponent({ name: 'FileCard' });
    await fileCard.vm.$emit('download');

    expect(wrapper.emitted('download')).toBeTruthy();
    expect(wrapper.emitted('download')?.[0]).toEqual(['file-1']);
  });

  it('emits delete event when file delete is triggered', async () => {
    const wrapper = mount(MediaGrid, {
      props: defaultProps,
    });

    const fileCard = wrapper.findComponent({ name: 'FileCard' });
    await fileCard.vm.$emit('delete');

    expect(wrapper.emitted('delete')).toBeTruthy();
    expect(wrapper.emitted('delete')?.[0]).toEqual(['file-1']);
  });

  it('emits preview event when file preview is triggered', async () => {
    const wrapper = mount(MediaGrid, {
      props: defaultProps,
    });

    const fileCard = wrapper.findComponent({ name: 'FileCard' });
    await fileCard.vm.$emit('preview', 'file-1', 'https://example.com/image1.png', 'Test Image 1');

    expect(wrapper.emitted('preview')).toBeTruthy();
    expect(wrapper.emitted('preview')?.[0]).toEqual([
      'file-1',
      'https://example.com/image1.png',
      'Test Image 1',
    ]);
  });

  it('passes correct props to FileCard', () => {
    const wrapper = mount(MediaGrid, {
      props: defaultProps,
    });

    const fileCard = wrapper.findComponent({ name: 'FileCard' });
    expect(fileCard.props('id')).toBe('file-1');
    expect(fileCard.props('name')).toBe('Test Image 1');
    expect(fileCard.props('url')).toBe('https://example.com/image1.png');
    expect(fileCard.props('ownerEmail')).toBe('test@example.com');
    expect(fileCard.props('isOwner')).toBe(true);
  });

  it('marks file as selected when id is in selectedFileIds', () => {
    const wrapper = mount(MediaGrid, {
      props: {
        ...defaultProps,
        selectedFileIds: new Set(['file-1']),
      },
    });

    const fileCard = wrapper.findComponent({ name: 'FileCard' });
    expect(fileCard.props('selected')).toBe(true);
  });
});

