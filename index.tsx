
import React, { useState, useEffect, useRef } from 'react';
import ReactDOM from 'react-dom/client';
import { GoogleGenAI, Chat } from '@google/genai';

// ============================================================================
// types.ts
// ============================================================================
type Page = 'Home' | 'Services' | 'Shop' | 'Community' | 'Profile' | 'Upload' | 'PostDetail' | 'PetAICompanion';

interface Comment {
    user: string;
    avatar: string;
    text: string;
}

interface Post {
    id: number;
    emoji: string;
    title: string;
    user: string;
    likes: number;
    avatar: string;
    image?: string | null;
    comments: Comment[];
}

interface Product {
    id: number;
    icon: React.ReactElement;
    name: string;
    desc: string;
    price: number;
    tag: string;
    tagColor: string;
}

// ============================================================================
// components/Icons.tsx
// ============================================================================
const HomeIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
    <polyline points="9 22 9 12 15 12 15 22" />
  </svg>
);

const ServicesIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="3" width="7" height="7"></rect>
    <rect x="14" y="3" width="7" height="7"></rect>
    <rect x="14" y="14" width="7" height="7"></rect>
    <rect x="3" y="14" width="7" height="7"></rect>
  </svg>
);

const ShopIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
    <line x1="3" y1="6" x2="21" y2="6" />
    <path d="M16 10a4 4 0 0 1-8 0" />
  </svg>
);

const CommunityIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
  </svg>
);

const ProfileIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
    <circle cx="12" cy="7" r="4" />
  </svg>
);

const CalendarIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
    <line x1="16" y1="2" x2="16" y2="6"></line>
    <line x1="8" y1="2" x2="8" y2="6"></line>
    <line x1="3" y1="10" x2="21" y2="10"></line>
  </svg>
);

const PawIcon = ({ className }: { className?: string }) => (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
        <path d="M12 2C9.25 2 7 4.25 7 7c0 1.5.67 2.85 1.7 3.8L4 16v2h2.5c.83 0 1.5-.67 1.5-1.5S7.33 15 6.5 15H6v-1.5l3.2-3.8C10.15 10.33 11 9.5 11 8c0-1.65-1.35-3-3-3s-3 1.35-3 3c0 .35.07.68.18.99A.5.5 0 0 1 4.5 9.5c-.28 0-.5-.22-.5-.5 0-2.21 1.79-4 4-4s4 1.79 4 4c0 1.06-.42 2.02-1.1 2.75l-.1.1c-.28.28-.28.72 0 1l.1.1c.45.45 1.04.7 1.65.7h.5c1.1 0 2-.9 2-2s-.9-2-2-2h-.5c-.28 0-.5.22-.5.5s.22.5.5.5h.5c.55 0 1 .45 1 1s-.45 1-1 1h-.5c-.61 0-1.2-.25-1.65-.7l-.1-.1c-.28-.28-.28.72 0-1l.1-.1C15.58 10.02 16 9.06 16 8c0-2.21-1.79-4-4-4zm4.82 7.01c.11-.31.18-.64.18-.99 0-1.65-1.35-3-3-3s-3 1.35-3 3c0 .95.45 1.79 1.15 2.36l3.2 3.8V15h-.5c-.83 0-1.5.67-1.5 1.5s.67 1.5 1.5 1.5H18v-2l-2.9-5.18c.93-.95 1.6-2.3 1.6-3.8 0-2.75-2.25-5-5-5s-5 2.25-5 5c0 .35.07.68.18.99a.5.5 0 0 1 .64.32.5.5 0 0 1-.32.64c-.31.11-.64.18-.99.18-1.65 0-3-1.35-3-3s1.35-3 3-3 3 1.35 3 3c0 .61-.18 1.18-.5 1.65l-.1.1c-.28.28-.72.28-1 0l-.1-.1C9.67 10.45 9 9.83 9 9c0-.55-.45-1-1-1s-1 .45-1 1c0 1.1.9 2 2 2s2-.9 2-2c0-.28.22-.5.5-.5s.5.22.5.5c0 .61.18 1.18.5 1.65l.1.1c.28.28.72.28 1 0l.1-.1c.32-.47.5-1.04.5-1.65 0-.55.45-1 1-1s1 .45 1 1c0 1.1-.9 2-2 2s-2-.9-2-2c0-.28-.22-.5-.5-.5s-.5.22-.5.5c0 .35-.07.68-.18.99z"/>
    </svg>
);


const LocationPinIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
    <circle cx="12" cy="10" r="3" />
  </svg>
);

const HeartIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
  </svg>
);

const InfoIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10" />
    <line x1="12" y1="16" x2="12" y2="12" />
    <line x1="12" y1="8" x2="12.01" y2="8" />
  </svg>
);

const UsersIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
    <circle cx="9" cy="7" r="4" />
    <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
    <path d="M16 3.13a4 4 0 0 1 0 7.75" />
  </svg>
);

const CheckCircleIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
    <polyline points="22 4 12 14.01 9 11.01" />
  </svg>
);

const DiamondIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 2L2 7l10 15 10-15-10-5z" />
  </svg>
);

const UrnIcon = ({ className }: { className?: string }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M5 2h14" />
        <path d="M5 22h14" />
        <path d="M7 2v4a3 3 0 0 0 3 3h4a3 3 0 0 0 3-3V2" />
        <path d="M8 12c0 2.21 1.79 4 4 4s4-1.79 4-4" />
        <path d="M7 9v10a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2V9" />
    </svg>
);

const CandleIcon = ({ className }: { className?: string }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M9 20h6" />
        <path d="M7 16h10v4H7z" />
        <path d="M12 16V4" />
        <path d="M10 4a2 2 0 1 1 4 0 4 4 0 0 1-4 4 2 2 0 0 0 0 4 2 2 0 1 1 0-4z" />
    </svg>
);

const ShoppingCartIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="9" cy="21" r="1" />
    <circle cx="20" cy="21" r="1" />
    <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
  </svg>
);

const SearchIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="11" cy="11" r="8" />
    <line x1="21" y1="21" x2="16.65" y2="16.65" />
  </svg>
);

const PlusIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="12" y1="5" x2="12" y2="19" />
    <line x1="5" y1="12" x2="19" y2="12" />
  </svg>
);

const ChevronRightIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="9 18 15 12 9 6" />
  </svg>
);

const CreditCardIcon = ({ className }: { className?: string }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="1" y="4" width="22" height="16" rx="2" ry="2"></rect>
        <line x1="1" y1="10" x2="23" y2="10"></line>
    </svg>
);

const ClockIcon = ({ className }: { className?: string }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10"></circle>
        <polyline points="12 6 12 12 16 14"></polyline>
    </svg>
);

const RefreshCwIcon = ({ className }: { className?: string }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="23 4 23 10 17 10"></polyline>
        <polyline points="1 20 1 14 7 14"></polyline>
        <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"></path>
    </svg>
);

const StoreIcon = ({ className }: { className?: string }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M3 9.5l.5-4.5H20.5L21 9.5M4 9.5V20a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1V9.5M12 9.5V21M8 21h8M5 9.5a7 7 0 1 1 14 0"/>
    </svg>
);

const FileTextIcon = ({ className }: { className?: string }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
        <polyline points="14 2 14 8 20 8"></polyline>
        <line x1="16" y1="13" x2="8" y2="13"></line>
        <line x1="16" y1="17" x2="8" y2="17"></line>
        <polyline points="10 9 9 9 8 9"></polyline>
    </svg>
);

const BriefcaseIcon = ({ className }: { className?: string }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="2" y="7" width="20" height="14" rx="2" ry="2"></rect>
        <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"></path>
    </svg>
);

const BellIcon = ({ className }: { className?: string }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path>
        <path d="M13.73 21a2 2 0 0 1-3.46 0"></path>
    </svg>
);

const SettingsIcon = ({ className }: { className?: string }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="3"></circle>
        <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path>
    </svg>
);

const GridIcon = ({ className }: { className?: string }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="3" width="7" height="7"></rect>
        <rect x="14" y="3" width="7" height="7"></rect>
        <rect x="14" y="14" width="7" height="7"></rect>
        <rect x="3" y="14" width="7" height="7"></rect>
    </svg>
);

const LogOutIcon = ({ className }: { className?: string }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
        <polyline points="16 17 21 12 16 7"></polyline>
        <line x1="21" y1="12" x2="9" y2="12"></line>
    </svg>
);

const ImageIcon = ({ className }: { className?: string }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
        <circle cx="8.5" cy="8.5" r="1.5"></circle>
        <polyline points="21 15 16 10 5 21"></polyline>
    </svg>
);

const XIcon = ({ className }: { className?: string }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <line x1="18" y1="6" x2="6" y2="18"></line>
        <line x1="6" y1="6" x2="18" y2="18"></line>
    </svg>
);

const TagIcon = ({ className }: { className?: string }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"></path>
        <line x1="7" y1="7" x2="7.01" y2="7"></line>
    </svg>
);

const SparklesIcon = ({ className }: { className?: string }) => (
    <svg className={className} fill="currentColor" viewBox="0 0 24 24" >
      <path d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09zM18.259 8.715L18 9.75l-.259-1.035a3.375 3.375 0 00-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 002.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 002.456 2.456L21.75 6l-1.035.259a3.375 3.375 0 00-2.456 2.456zM18 15.75l.259 1.035a3.375 3.375 0 002.456 2.456L21.75 18l-1.035.259a3.375 3.375 0 00-2.456 2.456L18 21.75l-.259-1.035a3.375 3.375 0 00-2.456-2.456L14.25 18l1.035-.259a3.375 3.375 0 002.456-2.456z" />
    </svg>
);

const EllipsisHorizontalIcon = ({ className }: { className?: string }) => (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
        <path fillRule="evenodd" d="M4.5 12a1.5 1.5 0 113 0 1.5 1.5 0 01-3 0zm6 0a1.5 1.5 0 113 0 1.5 1.5 0 01-3 0zm6 0a1.5 1.5 0 113 0 1.5 1.5 0 01-3 0z" clipRule="evenodd" />
    </svg>
);

const ArrowLeftIcon = ({ className }: { className?: string }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <line x1="19" y1="12" x2="5" y2="12"></line>
        <polyline points="12 19 5 12 12 5"></polyline>
    </svg>
);

const MessageCircleIcon = ({ className }: { className?: string }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"></path>
    </svg>
);

const ShareIcon = ({ className }: { className?: string }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"></path>
        <polyline points="16 6 12 2 8 6"></polyline>
        <line x1="12" y1="2" x2="12" y2="15"></line>
    </svg>
);

const SendIcon = ({ className }: { className?: string }) => (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
        <path d="M3.478 2.405a.75.75 0 00-.926.94l2.432 7.905H13.5a.75.75 0 010 1.5H4.984l-2.432 7.905a.75.75 0 00.926.94 60.519 60.519 0 0018.445-8.986.75.75 0 000-1.218A60.517 60.517 0 003.478 2.405z" />
    </svg>
);

const MenuIcon = ({ className }: { className?: string }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <line x1="3" y1="12" x2="21" y2="12"></line>
        <line x1="3" y1="6" x2="21" y2="6"></line>
        <line x1="3" y1="18" x2="21" y2="18"></line>
    </svg>
);

const ShoppingBagIcon = ({ className }: { className?: string }) => (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4zM3 6h18" />
      <path d="M16 10a4 4 0 01-8 0" />
    </svg>
);

// ============================================================================
// components/BottomNav.tsx
// ============================================================================
const Header: React.FC<{
  activePage: Page;
  setActivePage: (page: Page) => void;
  cartItemCount: number;
  onCartClick: () => void;
}> = ({ activePage, setActivePage, cartItemCount, onCartClick }) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const navItems: { label: Page; icon: React.ReactElement }[] = [
    { label: 'Home', icon: <HomeIcon /> },
    { label: 'Services', icon: <ServicesIcon /> },
    { label: 'Shop', icon: <ShopIcon /> },
    { label: 'Community', icon: <CommunityIcon /> },
    { label: 'Profile', icon: <ProfileIcon /> },
  ];

  const NavLink: React.FC<{item: typeof navItems[0]}> = ({ item }) => {
    const isActive = activePage === item.label;
    return (
        <a
          href="#"
          onClick={(e) => {
            e.preventDefault();
            setActivePage(item.label);
            setIsMenuOpen(false);
          }}
          className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
            isActive ? 'text-purple-600 bg-purple-50' : 'text-gray-600 hover:bg-gray-100'
          }`}
        >
          {item.label}
        </a>
    );
  }

  return (
    <header className="sticky top-0 bg-white/80 backdrop-blur-sm border-b border-gray-200 z-30">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center">
            <PawIcon className="w-8 h-8 text-purple-600 mr-2" />
            <span className="text-xl font-bold text-gray-800">Pet Memorial</span>
          </div>
          <div className="hidden md:flex items-center space-x-4">
             {navItems.map((item) => <NavLink key={item.label} item={item} /> )}
          </div>
          <div className="flex items-center">
            <button 
              onClick={onCartClick} 
              className="relative p-2 rounded-full text-gray-600 hover:bg-gray-100 hover:text-gray-800 mr-2"
              aria-label="Open cart"
            >
              <ShoppingBagIcon className="w-6 h-6" />
              {cartItemCount > 0 && (
                <span className="absolute top-0 right-0 block h-5 w-5 rounded-full bg-red-500 text-white text-xs flex items-center justify-center transform translate-x-1/2 -translate-y-1/2">
                  {cartItemCount}
                </span>
              )}
            </button>
            <div className="md:hidden">
              <button onClick={() => setIsMenuOpen(!isMenuOpen)} className="p-2 rounded-md text-gray-600 hover:bg-gray-100">
                {isMenuOpen ? <XIcon className="w-6 h-6" /> : <MenuIcon className="w-6 h-6" />}
              </button>
            </div>
          </div>
        </div>
      </div>
      {isMenuOpen && (
        <div className="md:hidden bg-white border-t">
          <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3">
             {navItems.map((item) => <NavLink key={item.label} item={item} /> )}
          </div>
        </div>
      )}
    </header>
  );
};

// ============================================================================
// components/App.tsx
// ============================================================================

const HomePage: React.FC<{ setActivePage: (page: Page) => void }> = ({ setActivePage }) => {
  const [activeTab, setActiveTab] = useState('Nearby Stores');

  return (
    <div>
      <div className="p-6 md:p-10 bg-gradient-to-b from-purple-200 via-fuchsia-100 to-transparent rounded-lg">
        <h1 className="text-3xl md:text-4xl font-bold text-gray-800">Pet Memorial Services</h1>
        <p className="text-gray-500 mt-2">Honoring the unconditional love they gave us</p>
      </div>

      <div className="px-4 -mt-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <button 
            onClick={() => setActivePage('Services')}
            className="bg-white/80 backdrop-blur-sm p-6 rounded-2xl shadow-lg shadow-purple-100/50 flex flex-col items-center text-center cursor-pointer transition-transform duration-200 hover:scale-105 hover:shadow-xl focus:outline-none focus:ring-2 focus:ring-purple-400 focus:ring-opacity-75">
            <div className="bg-blue-100 text-blue-500 rounded-xl p-3">
              <CalendarIcon className="w-10 h-10" />
            </div>
            <h3 className="font-bold text-lg mt-4 text-gray-800">Quick Booking</h3>
            <p className="text-sm text-gray-500 mt-1">Free pet pickup service</p>
          </button>
          <button 
            onClick={() => setActivePage('Services')}
            className="bg-white/80 backdrop-blur-sm p-6 rounded-2xl shadow-lg shadow-fuchsia-100/50 flex flex-col items-center text-center cursor-pointer transition-transform duration-200 hover:scale-105 hover:shadow-xl focus:outline-none focus:ring-2 focus:ring-purple-400 focus:ring-opacity-75">
            <div className="bg-green-100 text-green-500 rounded-xl p-3">
              <PawIcon className="w-10 h-10" />
            </div>
            <h3 className="font-bold text-lg mt-4 text-gray-800">Afterlife Process</h3>
            <p className="text-sm text-gray-500 mt-1">Detailed service guide</p>
          </button>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-md mt-6">
          <div className="flex justify-around">
            {[{ icon: <LocationPinIcon className="w-7 h-7 text-purple-500"/>, label: 'Store Booking', desc: 'Find nearby locations' },
             { icon: <HeartIcon className="w-7 h-7 text-red-400"/>, label: 'Memorials', desc: 'Custom keepsakes' },
             { icon: <InfoIcon className="w-7 h-7 text-sky-500"/>, label: 'About Us', desc: 'Trusted nationwide' },
             { icon: <UsersIcon className="w-7 h-7 text-orange-500"/>, label: 'Partnerships', desc: 'Business collaboration' }
            ].map(item => (
              <div key={item.label} className="flex flex-col items-center text-center w-1/4 px-2">
                <div className="p-3 bg-gray-100 rounded-full">{item.icon}</div>
                <p className="text-sm font-semibold mt-2 text-gray-700">{item.label}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-md mt-6 text-center bg-fuchsia-50">
          <h3 className="font-bold text-xl text-gray-800">Share & Get Rewards</h3>
          <p className="text-gray-500 mt-1">Nationwide pet cremation service • Years of expertise</p>
          <button className="bg-purple-500 text-white font-semibold py-2 px-8 rounded-full mt-4">Learn More</button>
        </div>

        <div className="mt-6">
          <div className="flex border-b">
            <button onClick={() => setActiveTab('Nearby Stores')} className={`py-2 px-4 font-semibold ${activeTab === 'Nearby Stores' ? 'text-purple-600 border-b-2 border-purple-600' : 'text-gray-500'}`}>Nearby Stores</button>
            <button onClick={() => setActiveTab('Reviews')} className={`py-2 px-4 font-semibold ${activeTab === 'Reviews' ? 'text-purple-600 border-b-2 border-purple-600' : 'text-gray-500'}`}>Reviews</button>
          </div>
          <div className="bg-white p-4 rounded-b-2xl rounded-r-2xl">
            <div className="flex items-center">
              <LocationPinIcon className="w-5 h-5 text-purple-500 mr-3" />
              <div>
                <p className="font-semibold text-gray-800">Select City</p>
                <p className="text-sm text-gray-500">Find the nearest pet memorial service location</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const ServicesPage: React.FC = () => {
    const services = [
        {
            title: "Basic Farewell",
            price: "120",
            petSize: "For small pets",
            features: ["Individual cremation service", "Urn bag included", "Memorial certificate", "24-hour pickup service", "Basic farewell ceremony"],
            popular: false
        },
        {
            title: "Premium Memorial",
            price: "280",
            petSize: "For small to medium pets",
            features: ["Individual cremation service", "Premium urn", "Memorial certificate & photo", "24-hour pickup service", "Warm farewell ceremony", "Fur keepsake creation", "Online memorial space"],
            popular: true
        },
        {
            title: "Eternal Tribute",
            price: "580",
            petSize: "For small, medium & large pets",
            features: ["VIP cremation service", "Premium custom urn", "Professional photo album", "24-hour dedicated pickup", "Private farewell ceremony", "Multiple fur keepsakes", "Permanent online memorial", "Bone & diamond customization", "Grief counseling support"],
            popular: false
        }
    ];

    return (
        <div>
            <div className="text-center p-6">
                <h1 className="text-3xl font-bold text-gray-800">Pet Funeral Services</h1>
                <p className="text-gray-500 mt-2 max-w-lg mx-auto">With love and respect, giving your beloved companion their final journey</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mt-4">
                {services.map(service => (
                    <div key={service.title} className={`bg-white p-6 rounded-2xl shadow-lg relative flex flex-col ${service.popular ? 'border-2 border-purple-400' : ''}`}>
                        {service.popular && <span className="absolute top-0 -mt-3 left-1/2 -translate-x-1/2 bg-purple-500 text-white text-xs font-bold px-3 py-1 rounded-full">Most Popular</span>}
                        <div className="text-center">
                            <h2 className="text-xl font-bold text-gray-800">{service.title}</h2>
                            <p className="text-sm text-gray-500 mt-1">{service.petSize}</p>
                            <p className="text-4xl font-bold text-purple-600 my-2">${service.price} <span className="text-lg font-normal text-gray-500">from</span></p>
                        </div>
                        <ul className="space-y-3 mt-4 flex-grow">
                            {service.features.map(feature => (
                                <li key={feature} className="flex items-center text-gray-600">
                                    <CheckCircleIcon className="w-5 h-5 text-purple-500 mr-3 flex-shrink-0"/>
                                    <span>{feature}</span>
                                </li>
                            ))}
                        </ul>
                        <button className={`w-full mt-6 py-3 rounded-xl font-semibold text-center ${service.popular ? 'bg-purple-600 text-white' : 'bg-gray-100 text-gray-700'}`}>
                            Select This Service
                        </button>
                    </div>
                ))}
            </div>
            
            <div className="mt-12">
              <div className="bg-white p-6 rounded-2xl shadow-lg">
                <h2 className="text-2xl font-bold text-gray-800 text-center mb-4">Service Commitment</h2>
                <ul className="space-y-3 text-gray-600 list-disc list-inside text-center max-w-md mx-auto">
                  <li>We provide 24/7 service, responding to your needs promptly</li>
                  <li>All service processes are transparent and open, giving you peace of mind</li>
                  <li>Our professional team treats every departed pet with the utmost respect and care</li>
                </ul>
              </div>
            </div>
        </div>
    );
};


const ShopPage: React.FC<{
    onAddToCart: (product: Product) => void;
    cart: Product[];
    isCartOpen: boolean;
    setIsCartOpen: (isOpen: boolean) => void;
}> = ({ onAddToCart, cart, isCartOpen, setIsCartOpen }) => {
    
    const products: Product[] = [
        {
            id: 1,
            icon: <DiamondIcon className="w-8 h-8 text-cyan-500" />,
            name: "Pet Ashes Necklace (Glass Pendant)",
            desc: "Beautiful glass pendant to keep your pet close",
            price: 65,
            tag: "Memorial",
            tagColor: "bg-blue-100 text-blue-600"
        },
        {
            id: 2,
            icon: <UrnIcon className="w-8 h-8 text-orange-500" />,
            name: "Scented Urn with Dried Flowers",
            desc: "Elegant urn with aromatic dried flowers",
            price: 95,
            tag: "Memorial",
            tagColor: "bg-blue-100 text-blue-600"
        },
        {
            id: 3,
            icon: <CandleIcon className="w-8 h-8 text-yellow-500" />,
            name: "Cremation Service Package",
            desc: "Complete cremation with memorial ceremony",
            price: 280,
            tag: "Service",
            tagColor: "bg-green-100 text-green-600"
        }
    ];

    const cartTotal = cart.reduce((total, item) => total + item.price, 0);

    return (
        <div className="relative">
             <div className="text-center p-6">
                <h1 className="text-3xl font-bold text-gray-800">Memorial Shop</h1>
                <p className="text-gray-500 mt-2">Cherish precious memories with our curated products</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mt-4">
                {products.map(product => (
                    <div key={product.id} className="bg-white p-4 rounded-2xl shadow-lg flex flex-col">
                        <div className="p-4 bg-gray-100 rounded-xl self-center">
                           {product.icon}
                        </div>
                        <div className="flex-grow pt-4 flex flex-col">
                            <div className="flex justify-between items-start">
                                <h3 className="font-bold text-gray-800 leading-tight">{product.name}</h3>
                                <span className={`text-xs font-semibold px-2 py-1 rounded-md ${product.tagColor} whitespace-nowrap`}>{product.tag}</span>
                            </div>
                            <p className="text-sm text-gray-500 my-2 flex-grow">{product.desc}</p>
                            <p className="text-lg font-bold text-purple-600">${product.price}</p>
                            <button 
                                onClick={() => onAddToCart(product)}
                                className="w-full mt-3 py-2 rounded-xl bg-gray-100 text-gray-700 font-semibold text-sm flex items-center justify-center transition-colors hover:bg-purple-100 hover:text-purple-700"
                            >
                                <ShoppingCartIcon className="w-4 h-4 mr-2" />
                                Add to Cart
                            </button>
                        </div>
                    </div>
                ))}
            </div>

            {isCartOpen && (
                 <div className="fixed inset-0 bg-black bg-opacity-50 z-40" onClick={() => setIsCartOpen(false)}></div>
            )}
            <div className={`fixed top-0 right-0 h-full w-full max-w-md bg-white shadow-2xl transform transition-transform duration-300 ease-in-out z-50 ${isCartOpen ? 'translate-x-0' : 'translate-x-full'}`}>
                <div className="flex flex-col h-full">
                    <div className="flex justify-between items-center p-4 border-b">
                        <h2 className="text-xl font-bold">Your Cart</h2>
                        <button onClick={() => setIsCartOpen(false)}>
                            <XIcon className="w-6 h-6 text-gray-500" />
                        </button>
                    </div>
                    {cart.length === 0 ? (
                        <p className="text-gray-500 text-center py-8 flex-grow flex items-center justify-center">Your cart is empty.</p>
                    ) : (
                        <div className="p-4 space-y-3 flex-grow overflow-y-auto">
                            {cart.map((item, index) => (
                                <div key={`${item.id}-${index}`} className="flex items-center justify-between">
                                    <div>
                                        <p className="font-semibold">{item.name}</p>
                                        <p className="text-sm text-gray-500">${item.price.toFixed(2)}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                    {cart.length > 0 && (
                        <div className="p-4 border-t">
                            <div className="flex justify-between items-center font-bold text-lg">
                                <span>Total</span>
                                <span>${cartTotal.toFixed(2)}</span>
                            </div>
                            <button className="w-full mt-4 bg-purple-600 text-white font-bold py-3 rounded-xl">
                                Checkout
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};


const CommunityPage: React.FC<{
    setActivePage: (page: Page) => void;
    posts: Post[];
    onPostSelect: (post: Post) => void;
}> = ({ setActivePage, posts, onPostSelect }) => {
    const [activeTab, setActiveTab] = useState('Discover');

    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                 <div className="flex space-x-2 md:space-x-6 border-b">
                    {['Follow', 'Discover', 'Nearby'].map(tab => (
                        <button key={tab} onClick={() => setActiveTab(tab)} className={`text-lg font-bold pb-2 transition-colors duration-200 ${activeTab === tab ? 'text-gray-900 border-b-2 border-purple-600' : 'text-gray-400'}`}>{tab}</button>
                    ))}
                </div>
                 <button onClick={() => setActivePage('Upload')} className="bg-purple-600 text-white font-semibold py-2 px-4 rounded-lg flex items-center">
                    <PlusIcon className="w-5 h-5 mr-2" />
                    New Post
                </button>
            </div>
            
            <main className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {posts.map((post) => (
                    <div key={post.id} onClick={() => onPostSelect(post)} className="bg-white rounded-xl flex flex-col overflow-hidden shadow-lg cursor-pointer transition-transform hover:scale-105 duration-200">
                        {post.image ? (
                           <img src={post.image} alt={post.title} className="w-full h-48 object-cover" />
                        ) : (
                           <div className="text-5xl text-center flex-grow flex items-center justify-center p-4 h-48 bg-fuchsia-50">{post.emoji}</div>
                        )}
                        <div className="p-3 flex flex-col flex-grow justify-end">
                            <p className="font-semibold text-gray-800 line-clamp-2">{post.title}</p>
                            <div className="flex justify-between items-center mt-2">
                                <div className="flex items-center">
                                    <img src={post.avatar} alt={post.user} className="w-6 h-6 rounded-full mr-2" />
                                    <span className="text-sm text-gray-500 truncate">{post.user}</span>
                                </div>
                                <div className="flex items-center text-sm text-gray-500">
                                    <HeartIcon className="w-4 h-4 mr-1" />
                                    <span>{post.likes}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
            </main>
        </div>
    );
};

const ProfilePage: React.FC<{ setActivePage: (page: Page) => void }> = ({ setActivePage }) => {
    const orderIcons = [
        { icon: <CreditCardIcon />, label: "Pending Payment" },
        { icon: <ClockIcon />, label: "In Service" },
        { icon: <CheckCircleIcon />, label: "Pending Confirm" },
        { icon: <RefreshCwIcon />, label: "Returns/After-sales" },
    ];
    const managementIcons = [
        { icon: <StoreIcon />, label: "Open Store" },
        { icon: <FileTextIcon />, label: "Invoices" },
        { icon: <BriefcaseIcon />, label: "Job Opportunities" },
        { icon: <BellIcon />, label: "Notifications" },
        { icon: <PawIcon />, label: "Pet Memorial Credentials" },
        { icon: <SettingsIcon />, label: "Settings" },
        { icon: <GridIcon />, label: "Apply to Join" },
        { icon: <LogOutIcon />, label: "Sign Out" },
    ];

    return (
        <div>
            <div className="p-6 bg-white rounded-lg shadow-md">
                <div className="flex items-center">
                    <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mr-6">
                        <PawIcon className="w-10 h-10 text-gray-400" />
                    </div>
                    <div>
                        <h2 className="text-2xl font-bold text-gray-800">Guest</h2>
                        <p className="text-gray-500">User ID: 33650</p>
                    </div>
                </div>
            </div>
            <div className="mt-6 space-y-6">
                <div className="bg-white p-4 rounded-2xl shadow-md">
                    <div className="flex justify-between items-center mb-4">
                        <h3 className="font-bold text-gray-800">My Orders</h3>
                        <a href="#" className="text-sm text-gray-500 flex items-center">View All <ChevronRightIcon className="w-4 h-4"/></a>
                    </div>
                    <div className="flex justify-around">
                        {orderIcons.map(item => (
                            <div key={item.label} className="flex flex-col items-center text-center w-1/4">
                                <div className="text-gray-600">{React.cloneElement(item.icon, { className: 'w-8 h-8' })}</div>
                                <p className="text-xs mt-2 text-gray-600">{item.label}</p>
                            </div>
                        ))}
                    </div>
                </div>

                <button 
                    onClick={() => setActivePage('PetAICompanion')}
                    className="w-full p-6 rounded-2xl shadow-md text-center bg-gradient-to-br from-blue-100 to-purple-100 transition-transform duration-200 hover:scale-105 active:scale-100"
                >
                    <h3 className="font-bold text-lg text-gray-800">Pet Memorial AI Model</h3>
                    <p className="text-gray-500 mt-1">If only you could become an angel like your furry child~</p>
                    <div className="bg-white text-gray-700 text-sm font-semibold py-2 px-6 rounded-full mt-3 shadow inline-block">Learn More</div>
                </button>

                <div className="bg-white p-4 rounded-2xl shadow-md">
                    <div className="grid grid-cols-4 gap-y-6">
                        {managementIcons.map(item => (
                            <div key={item.label} className="flex flex-col items-center text-center">
                                <div className="text-gray-600">{React.cloneElement(item.icon, { className: 'w-8 h-8' })}</div>
                                <p className="text-xs mt-2 text-gray-600">{item.label}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};

const UploadPage: React.FC<{
    setActivePage: (page: Page) => void;
    onPublish: (post: { caption: string; image: string | null }) => void;
}> = ({ setActivePage, onPublish }) => {
    const [imagePreview, setImagePreview] = useState<string | null>(null);
    const [caption, setCaption] = useState('');
    const fileInputRef = React.useRef<HTMLInputElement>(null);

    const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setImagePreview(reader.result as string);
            };
            reader.readAsDataURL(file);
        }
    };

    const triggerFileSelect = () => fileInputRef.current?.click();

    const handlePublish = () => {
        if (!imagePreview && !caption.trim()) return;
        onPublish({ caption, image: imagePreview });
    };

    return (
        <div className="bg-white p-6 rounded-lg shadow-md max-w-2xl mx-auto">
            <div className="flex justify-between items-center mb-4">
                <h1 className="text-2xl font-bold text-gray-800">New Post</h1>
                <div>
                     <button onClick={() => setActivePage('Community')} className="font-semibold text-gray-600 mr-4">Cancel</button>
                    <button 
                        onClick={handlePublish}
                        className="font-semibold text-white bg-purple-600 rounded-lg px-6 py-2 text-sm disabled:bg-purple-300 transition-colors"
                        disabled={!imagePreview && !caption.trim()}
                    >
                        Publish
                    </button>
                </div>
            </div>

            <div className="space-y-4">
                <textarea
                    value={caption}
                    onChange={(e) => setCaption(e.target.value)}
                    placeholder="Share something..."
                    className="w-full h-40 border rounded-lg p-2 focus:ring-purple-500 focus:border-purple-500 resize-none placeholder-gray-500 text-base"
                />
                {imagePreview ? (
                    <div className="relative w-32 h-32">
                        <img src={imagePreview} alt="Preview" className="w-32 h-32 object-cover rounded-lg" />
                        <button onClick={() => setImagePreview(null)} className="absolute -top-2 -right-2 bg-gray-800 text-white rounded-full p-1 shadow-lg">
                            <XIcon className="w-4 h-4" />
                        </button>
                    </div>
                ) : (
                    <button onClick={triggerFileSelect} className="w-32 h-32 bg-white rounded-lg border-2 border-dashed border-gray-300 flex items-center justify-center text-gray-400 transition-colors hover:bg-gray-50 hover:border-purple-400">
                       <div className="text-center">
                         <ImageIcon className="w-8 h-8 mx-auto" />
                         <span className="text-sm mt-1">Photo/Video</span>
                       </div>
                    </button>
                )}
            </div>
            
             <div className="border-t mt-4 pt-4 flex flex-wrap gap-2">
                <button className="flex items-center bg-gray-100 text-gray-700 text-sm px-3 py-1.5 rounded-full transition-colors hover:bg-gray-200">
                   <UsersIcon className="w-4 h-4 mr-1.5" /> @ Friends
                </button>
                <button className="flex items-center bg-gray-100 text-gray-700 text-sm px-3 py-1.5 rounded-full transition-colors hover:bg-gray-200">
                   <TagIcon className="w-4 h-4 mr-1.5" /> Add Tag
                </button>
                <button className="flex items-center bg-gray-100 text-gray-700 text-sm px-3 py-1.5 rounded-full transition-colors hover:bg-gray-200">
                   <LocationPinIcon className="w-4 h-4 mr-1.5" /> Add Location
                </button>
                <button className="flex items-center bg-purple-100 text-purple-700 text-sm font-semibold px-3 py-1.5 rounded-full transition-colors hover:bg-purple-200">
                   <SparklesIcon className="w-4 h-4 mr-1.5" /> AI Assistant
                </button>
            </div>

            <input
                type="file"
                ref={fileInputRef}
                onChange={handleImageUpload}
                accept="image/*"
                capture="environment"
                className="hidden"
            />
        </div>
    );
};

const PostDetailPage: React.FC<{
    post: Post | null;
    onBack: () => void;
    onLike: (postId: number) => void;
    onAddComment: (postId: number, text: string) => void;
}> = ({ post, onBack, onLike, onAddComment }) => {
    const [newComment, setNewComment] = useState('');

    if (!post) {
        return (
            <div className="text-center">
                <p>Post not found.</p>
                <button onClick={onBack} className="mt-4 text-purple-600 font-semibold">Go Back to Community</button>
            </div>
        );
    }
    
    const handleCommentSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (newComment.trim()) {
            onAddComment(post.id, newComment.trim());
            setNewComment('');
        }
    };

    return (
        <div className="bg-white max-w-4xl mx-auto rounded-lg shadow-xl overflow-hidden">
            <div className="md:flex">
                <div className="md:w-1/2">
                    {post.image ? 
                        <img src={post.image} alt={post.title} className="w-full h-full object-cover" /> :
                        <div className="w-full h-full bg-fuchsia-50 flex items-center justify-center text-7xl">{post.emoji}</div>
                    }
                </div>
                <div className="md:w-1/2 flex flex-col">
                    <header className="border-b p-4 flex justify-between items-center">
                        <div className="flex items-center overflow-hidden">
                            <img src={post.avatar} alt={post.user} className="w-10 h-10 rounded-full mr-3 flex-shrink-0" />
                            <span className="font-semibold truncate">{post.user}</span>
                        </div>
                        <button className="font-semibold text-white bg-purple-600 rounded-full px-4 py-1.5 text-sm ml-auto flex-shrink-0">Follow</button>
                    </header>
                    
                    <main className="flex-grow p-4 overflow-y-auto">
                        <p className="text-gray-800">{post.title}</p>
                        <p className="text-xs text-gray-400 mt-2">Posted 2 hours ago</p>

                        <div className="border-t border-b border-gray-100 my-4 py-3 flex justify-around">
                            <button className="flex items-center text-gray-600 space-x-2">
                               <ShareIcon className="w-5 h-5" />
                               <span>Share</span>
                            </button>
                             <button className="flex items-center text-gray-600 space-x-2">
                               <MessageCircleIcon className="w-5 h-5" />
                               <span>{post.comments.length}</span>
                            </button>
                            <button onClick={() => onLike(post.id)} className="flex items-center text-gray-600 space-x-2">
                               <HeartIcon className="w-5 h-5" />
                               <span>{post.likes}</span>
                            </button>
                        </div>

                        <div className="space-y-4">
                            <h3 className="font-semibold">Comments ({post.comments.length})</h3>
                            {post.comments.map((comment, index) => (
                                 <div key={index} className="flex items-start space-x-3">
                                    <img src={comment.avatar} alt={comment.user} className="w-8 h-8 rounded-full flex-shrink-0" />
                                    <div className="flex-grow">
                                        <p className="text-sm text-gray-500">{comment.user}</p>
                                        <p className="text-gray-800">{comment.text}</p>
                                    </div>
                                </div>
                            ))}
                             {post.comments.length === 0 && (
                                <p className="text-gray-500 text-sm">Be the first to comment!</p>
                            )}
                        </div>
                    </main>

                     <footer className="border-t p-2">
                        <form onSubmit={handleCommentSubmit} className="flex items-center">
                            <input
                                type="text"
                                value={newComment}
                                onChange={(e) => setNewComment(e.target.value)}
                                placeholder="Add a comment..."
                                className="w-full bg-gray-100 border-none rounded-full px-4 py-2 focus:ring-purple-500 text-sm"
                            />
                            <button type="submit" className="ml-2 font-semibold text-purple-600 px-3 py-2 text-sm">Send</button>
                        </form>
                    </footer>
                </div>
            </div>
        </div>
    );
};

const PetAICompanionPage: React.FC<{
    setActivePage: (page: Page) => void;
}> = ({ setActivePage }) => {
    const [petType, setPetType] = useState<'Dog' | 'Cat' | null>(null);
    const [chat, setChat] = useState<Chat | null>(null);
    const [messages, setMessages] = useState<{ sender: 'user' | 'ai', text: string }[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [userInput, setUserInput] = useState('');
    const messagesEndRef = React.useRef<HTMLDivElement>(null);

    React.useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages, isLoading]);

    const handleSelectPet = async (type: 'Dog' | 'Cat') => {
        setPetType(type);
        try {
            const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
            const newChat = ai.chats.create({
                model: 'gemini-2.5-flash',
                config: {
                    systemInstruction: `You are the spirit of my beloved ${type}, now in a peaceful place. Comfort me and talk about our happy memories together. Keep your responses short (1-2 sentences), gentle, and full of love. Start the conversation by greeting me lovingly.`
                },
            });
            setChat(newChat);
            setIsLoading(true);
            const response = await newChat.sendMessage({ message: "Hello? Are you there?" });
            setIsLoading(false);
            setMessages([{ sender: 'ai', text: response.text }]);
        } catch (error) {
            console.error("Failed to initialize AI chat:", error);
            setIsLoading(false);
            setMessages([{ sender: 'ai', text: 'Sorry, I am having trouble connecting right now.' }]);
        }
    };

    const handleSendMessage = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!userInput.trim() || !chat || isLoading) return;
        
        const userMessage = { sender: 'user' as const, text: userInput.trim() };
        setMessages(prev => [...prev, userMessage]);
        setUserInput('');
        setIsLoading(true);

        try {
            const response = await chat.sendMessage({ message: userMessage.text });
            const aiMessage = { sender: 'ai' as const, text: response.text };
            setMessages(prev => [...prev, aiMessage]);
        } catch (error) {
            console.error("AI response error:", error);
            const errorMessage = { sender: 'ai' as const, text: 'I am sorry, something went wrong. Let\'s try again in a moment.' };
            setMessages(prev => [...prev, errorMessage]);
        } finally {
            setIsLoading(false);
        }
    };
    
    const resetChat = () => {
        setPetType(null);
        setChat(null);
        setMessages([]);
    }

    if (!petType) {
        return (
            <div className="flex flex-col items-center justify-center p-6 space-y-8 min-h-[60vh]">
                <h1 className="text-3xl font-bold text-gray-800">Choose a Companion</h1>
                <p className="text-gray-600 text-center">Select the type of pet you wish to connect with in their memory.</p>
                <div className="grid grid-cols-2 gap-6 w-full max-w-xs">
                    <button onClick={() => handleSelectPet('Dog')} className="bg-white p-6 rounded-2xl shadow-lg flex flex-col items-center text-center cursor-pointer transition-transform duration-200 hover:scale-105 active:scale-95">
                        <span className="text-5xl mb-3">🐶</span>
                        <h3 className="font-bold text-gray-800">Dog</h3>
                    </button>
                     <button onClick={() => handleSelectPet('Cat')} className="bg-white p-6 rounded-2xl shadow-lg flex flex-col items-center text-center cursor-pointer transition-transform duration-200 hover:scale-105 active:scale-95">
                        <span className="text-5xl mb-3">🐱</span>
                        <h3 className="font-bold text-gray-800">Cat</h3>
                    </button>
                </div>
            </div>
        );
    }

    return (
       <div className="bg-white rounded-lg shadow-xl max-w-lg mx-auto flex flex-col h-[80vh]">
            <header className="border-b h-16 flex items-center p-4 z-10">
                <button onClick={resetChat}><ArrowLeftIcon className="w-6 h-6 text-gray-700" /></button>
                <div className="flex flex-col items-center flex-grow">
                    <h1 className="text-lg font-semibold">{petType === 'Dog' ? '🐶' : '🐱'} Your Companion</h1>
                    <p className="text-xs text-green-500">Connected</p>
                </div>
                <div className="w-6"></div>
            </header>

            <main className="flex-grow p-4 overflow-y-auto space-y-4">
                {messages.map((msg, index) => (
                    <div key={index} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                        <div className={`max-w-[80%] rounded-2xl px-4 py-2.5 shadow-sm ${msg.sender === 'user' ? 'bg-purple-500 text-white rounded-br-lg' : 'bg-gray-200 text-gray-800 rounded-bl-lg'}`}>
                            <p className="text-sm leading-relaxed">{msg.text}</p>
                        </div>
                    </div>
                ))}
                {isLoading && (
                    <div className="flex justify-start">
                         <div className="bg-gray-200 text-gray-800 shadow-sm rounded-2xl rounded-bl-lg px-4 py-2 flex items-center space-x-1.5">
                            <span className="w-2 h-2 bg-gray-400 rounded-full animate-pulse"></span>
                            <span className="w-2 h-2 bg-gray-400 rounded-full animate-pulse" style={{ animationDelay: '0.2s' }}></span>
                            <span className="w-2 h-2 bg-gray-400 rounded-full animate-pulse" style={{ animationDelay: '0.4s' }}></span>
                        </div>
                    </div>
                )}
                <div ref={messagesEndRef} />
            </main>

            <footer className="p-2 border-t flex-shrink-0">
                 <form onSubmit={handleSendMessage} className="flex items-center space-x-2">
                    <input
                        type="text"
                        value={userInput}
                        onChange={(e) => setUserInput(e.target.value)}
                        placeholder="Say something..."
                        className="w-full bg-gray-100 border-none rounded-full px-4 py-2.5 focus:ring-purple-500 text-sm"
                        disabled={isLoading}
                    />
                    <button type="submit" className="bg-purple-600 text-white p-2.5 rounded-full disabled:bg-purple-300 transition-colors" disabled={isLoading || !userInput.trim()}>
                        <SendIcon className="w-5 h-5" />
                    </button>
                </form>
            </footer>
        </div>
    );
};


const initialPosts: Post[] = [
    { id: 1, emoji: '🐕', title: "Remembering my best friend forever 🌈", user: "Sarah M.", likes: 234, avatar: 'https://picsum.photos/id/1027/100/100', image: 'https://picsum.photos/id/237/600/600', comments: [] },
    { id: 2, emoji: '🐈', title: "Creating a memorial space at home 💙", user: "John D.", likes: 189, avatar: 'https://picsum.photos/id/1005/100/100', image: 'https://picsum.photos/id/1074/600/600', comments: [] },
    { id: 3, emoji: '🐶', title: "Beautiful ceremony experience - highly recommended for all pet parents.", user: "Emma L.", likes: 312, avatar: 'https://picsum.photos/id/1011/100/100', image: null, comments: [] },
    { id: 4, emoji: '🐇', title: "DIY memorial photo album tutorial", user: "Mike R.", likes: 96, avatar: 'https://picsum.photos/id/1012/100/100', image: 'https://picsum.photos/id/433/600/600', comments: [] },
];

const App: React.FC = () => {
  const [activePage, setActivePage] = useState<Page>('Home');
  const [posts, setPosts] = useState<Post[]>(initialPosts);
  const [selectedPost, setSelectedPost] = useState<Post | null>(null);
  const [cart, setCart] = useState<Product[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);


  const handleAddToCart = (product: Product) => {
    setCart(prevCart => [...prevCart, product]);
    setIsCartOpen(true);
  };

  const handlePublishPost = ({ caption, image }: { caption: string; image: string | null }) => {
    const newPost: Post = {
        id: Date.now(),
        emoji: '🐾',
        title: caption,
        user: "Guest",
        likes: 0,
        avatar: 'https://picsum.photos/id/338/100/100',
        image: image,
        comments: [],
    };
    setPosts(prevPosts => [newPost, ...prevPosts]);
    setActivePage('Community');
  };
  
  const handlePostSelect = (post: Post) => {
    setSelectedPost(post);
    setActivePage('PostDetail');
  }

  const handleLikePost = (postId: number) => {
    const updatedPosts = posts.map(p => p.id === postId ? {...p, likes: p.likes + 1} : p);
    setPosts(updatedPosts);
    if(selectedPost && selectedPost.id === postId) {
      setSelectedPost({...selectedPost, likes: selectedPost.likes + 1});
    }
  };

  const handleAddComment = (postId: number, text: string) => {
      const newComment: Comment = {
        user: 'Guest',
        avatar: 'https://picsum.photos/id/338/100/100',
        text,
      };
      const updatedPosts = posts.map(p => p.id === postId ? {...p, comments: [...p.comments, newComment]} : p);
      setPosts(updatedPosts);
      if(selectedPost && selectedPost.id === postId) {
        setSelectedPost({...selectedPost, comments: [...selectedPost.comments, newComment]});
      }
  };

  const renderPage = () => {
    switch (activePage) {
      case 'Home':
        return <HomePage setActivePage={setActivePage} />;
      case 'Services':
        return <ServicesPage />;
      case 'Shop':
        return <ShopPage onAddToCart={handleAddToCart} cart={cart} isCartOpen={isCartOpen} setIsCartOpen={setIsCartOpen} />;
      case 'Community':
        return <CommunityPage setActivePage={setActivePage} posts={posts} onPostSelect={handlePostSelect} />;
      case 'Profile':
        return <ProfilePage setActivePage={setActivePage} />;
      case 'Upload':
        return <UploadPage setActivePage={setActivePage} onPublish={handlePublishPost} />;
      case 'PostDetail':
        return <PostDetailPage post={selectedPost} onBack={() => setActivePage('Community')} onLike={handleLikePost} onAddComment={handleAddComment} />;
      case 'PetAICompanion':
        return <PetAICompanionPage setActivePage={setActivePage} />;
      default:
        return <HomePage setActivePage={setActivePage} />;
    }
  };
  
  return (
    <div className="min-h-screen bg-gray-50 font-sans">
      <Header activePage={activePage} setActivePage={setActivePage} cartItemCount={cart.length} onCartClick={() => setIsCartOpen(!isCartOpen)} />
      <main className="max-w-7xl mx-auto py-8 px-4">
        {renderPage()}
      </main>
    </div>
  );
};

// ============================================================================
// Entry point
// ============================================================================
const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error("Could not find root element to mount to");
}
const root = ReactDOM.createRoot(rootElement);
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
