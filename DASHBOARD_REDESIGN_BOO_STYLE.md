# Dashboard Redesign - Boo Dating App Style 🎨

## Current Problem:
- All user data cramped in "i" button
- Profiles showing as status cards
- Not engaging or attractive UI

## Target Design (Like Boo Dating App):

### Layout Structure:
```
┌─────────────────────────┐
│   Profile Photo 1       │ ← Name, Location, Education visible
│   (Swipeable)           │
└─────────────────────────┘

┌─────────────────────────┐
│  📝 Data Card 1          │
│  • Interests             │
│  • Looking For           │
└─────────────────────────┘

┌─────────────────────────┐
│   Profile Photo 2       │ ← Name, Location, Education visible
│   (Swipeable)           │
└─────────────────────────┘

┌─────────────────────────┐
│  📝 Data Card 2          │
│  • About Me              │
│  • Personality Type      │
└─────────────────────────┘

┌─────────────────────────┐
│   Profile Photo 3       │ ← Name, Location, Education visible
│   (if available)        │
└─────────────────────────┘

┌─────────────────────────┐
│  📝 Data Card 3          │
│  • Religion              │
│  • Education Details     │
│  • Other Info            │
└─────────────────────────┘
```

### Profile Card Display (On Each Photo):
- **Name** (Large, bold)
- **Age** 
- **Location** (with pin icon)
- **Education** (degree/university)
- **Swipe Actions** (❌ 💚 ⭐)

### Data Cards (Between Photos):
**Card 1 - Interests & Goals:**
- Interests/Hobbies (tags/chips)
- Looking For (relationship goal)

**Card 2 - About & Personality:**
- About Me (bio text)
- Personality Type (MBTI/Enneagram)
- Height

**Card 3 - Additional Info:**
- Religion
- Education Level
- Drinking/Smoking
- Other preferences

### If User Has Only 1-2 Photos:
- Show all data cards together at bottom
- Grouped in sections
- Clean input box style

## Technical Implementation Needed:

### 1. Create New Component: `InfoCard.tsx`
```typescript
interface InfoCardProps {
  title: string;
  data: Array<{ label: string; value: string; icon?: string }>;
}
```

### 2. Modify ProfileCard Component:
- Keep ONLY photo with overlay info
- Remove expanded info modal
- Show: Name, Age, Location, Education

### 3. Update Dashboard Layout:
```typescript
const renderProfileWithData = (profile, index) => {
  const photoIndex = Math.floor(index / 2);
  const isPhotoSlide = index % 2 === 0;
  
  if (isPhotoSlide && profile.photos[photoIndex]) {
    return <ProfileCard photo={profile.photos[photoIndex]} />;
  } else {
    return <InfoCard data={getDataForCard(index)} />;
  }
}
```

### 4. Data Distribution Logic:
```typescript
const distributeUserData = (profile) => {
  const totalPhotos = profile.photos?.length || 1;
  const dataCards = totalPhotos; // One data card per photo
  
  const allData = {
    card1: ['interests', 'lookingFor'],
    card2: ['about', 'personalityType', 'height'],
    card3: ['religion', 'education', 'drinking', 'smoking']
  };
  
  if (totalPhotos === 1) {
    // Show all data in one card below photo
    return [allData.card1, allData.card2, allData.card3].flat();
  } else {
    // Distribute across multiple cards
    return distributeEvenly(allData, totalPhotos);
  }
}
```

## UI/UX Improvements:

### Colors & Theme:
- Use pastel colors for data cards
- Gradient backgrounds
- Smooth transitions between slides

### Typography:
- Large, readable fonts for names
- Icon-based labels
- Tag-style interests

### Interactions:
- Swipe to navigate photos
- Tap to see full info
- Smooth animations

## Files to Modify:

1. **`/components/ProfileCard.tsx`** - Simplify to photo + basic info only
2. **`/components/InfoCard.tsx`** - NEW - Data display cards
3. **`/app/(tabs)/dashboard.tsx`** - Interleave profiles and data cards
4. **`/components/PhotoCarousel.tsx`** - Maybe integrate with new layout

## Priority Tasks:

### Phase 1 (Urgent):
- [ ] Create InfoCard component
- [ ] Simplify ProfileCard (remove i button, expanded view)
- [ ] Add Name, Location, Education to photo overlay

### Phase 2:
- [ ] Implement data distribution logic
- [ ] Handle 1-photo vs multi-photo cases
- [ ] Style data cards (Boo-like design)

### Phase 3:
- [ ] Smooth transitions
- [ ] Polish UI/UX
- [ ] Test with different profile data

## Expected Result:
Beautiful, engaging dashboard that mimics Boo dating app's style with profiles and data interleaved naturally, making browsing more enjoyable and informative!

---

**Note:** This is a MAJOR redesign - will take significant development time. Should we proceed step by step?
