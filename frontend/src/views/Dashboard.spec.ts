import { describe, it, expect, vi, beforeEach } from 'vitest';
import { mount } from '@vue/test-utils';
import Dashboard from './Dashboard.vue';

const mockUploadMultiple = vi.fn();
const mockDeleteMediaItem = vi.fn();
const mockGetMyMedia = vi.fn();
const mockGetSharedWithMe = vi.fn();
const mockGetSharedByMe = vi.fn();

vi.mock('@/api/media-library', () => ({
  getMediaLibrary: () => ({
    mediaLibraryControllerUploadMultiple: mockUploadMultiple,
    mediaLibraryControllerDeleteMediaItem: mockDeleteMediaItem,
  }),
}));

vi.mock('@/api/media-query', () => ({
  getMediaQuery: () => ({
    mediaQueryControllerGetMyMedia: mockGetMyMedia,
    mediaQueryControllerGetSharedWithMe: mockGetSharedWithMe,
    mediaQueryControllerGetSharedByMe: mockGetSharedByMe,
  }),
}));

describe('Dashboard', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockGetMyMedia.mockResolvedValue([]);
    mockGetSharedWithMe.mockResolvedValue([]);
    mockGetSharedByMe.mockResolvedValue([]);
  });

  it('renders dashboard header', () => {
    const wrapper = mount(Dashboard);
    expect(wrapper.findComponent({ name: 'DashboardHeader' }).exists()).toBe(true);
  });

  it('renders media grids for all sections', () => {
    const wrapper = mount(Dashboard);
    const mediaGrids = wrapper.findAllComponents({ name: 'MediaGrid' });
    expect(mediaGrids).toHaveLength(3);
  });

  it('renders file selection bar component', () => {
    const wrapper = mount(Dashboard);
    const selectionBar = wrapper.findComponent({ name: 'FileSelectionBar' });
    expect(selectionBar.exists()).toBe(true);
  });

  it('renders upload FAB button', () => {
    const wrapper = mount(Dashboard);
    const uploadFAB = wrapper.findComponent({ name: 'UploadFAB' });
    expect(uploadFAB.exists()).toBe(true);
  });

  it('calls API functions on mount', async () => {
    mount(Dashboard);
    await new Promise(resolve => setTimeout(resolve, 100));
    
    expect(mockGetMyMedia).toHaveBeenCalled();
    expect(mockGetSharedWithMe).toHaveBeenCalled();
    expect(mockGetSharedByMe).toHaveBeenCalled();
  });
});

