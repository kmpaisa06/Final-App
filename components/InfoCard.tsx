import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import {
    Dimensions,
    Image,
    StyleSheet,
    Text,
    View,
} from 'react-native';

const { width } = Dimensions.get('window');

interface InfoItem {
  label: string;
  value: string | string[];
  icon: string;
}

interface InfoCardProps {
  title: string;
  items: InfoItem[];
}

export default function InfoCard({ title, items }: InfoCardProps) {
  const renderItem = (item: InfoItem, index: number) => {
    // Handle photo URLs array (special case for "My Photos" card)
    if (item.label === 'Photos' && Array.isArray(item.value)) {
      return (
        <View key={index} style={styles.photosVertical}>
          {item.value.map((photoUrl: string, photoIndex: number) => (
            <View key={photoIndex} style={styles.fullPhotoContainer}>
              <Image 
                source={{ uri: photoUrl }} 
                style={styles.fullPhoto}
                resizeMode="cover"
              />
            </View>
          ))}
        </View>
      );
    }
    
    // Handle array values (like interests, personality, lifestyle)
    if (Array.isArray(item.value)) {
      return (
        <View key={index} style={styles.section}>
          <View style={styles.sectionHeader}>
            <Ionicons name={item.icon as any} size={18} color="#FF6B9D" />
            <Text style={styles.sectionLabel}>{item.label}</Text>
          </View>
          <View style={styles.tagsContainer}>
            {item.value.map((tag: string, tagIndex: number) => (
              <View key={tagIndex} style={styles.tag}>
                <Text style={styles.tagText}>{tag}</Text>
              </View>
            ))}
          </View>
        </View>
      );
    }

    // Handle single string values
    return (
      <View key={index} style={styles.infoRow}>
        <View style={styles.infoIconContainer}>
          <Ionicons name={item.icon as any} size={16} color="#666" />
        </View>
        <View style={styles.infoTextContainer}>
          <Text style={styles.infoLabel}>{item.label}</Text>
          <Text style={styles.infoValue}>{item.value}</Text>
        </View>
      </View>
    );
  };

  return (
    <View style={styles.card}>
      <Text style={styles.cardTitle}>{title}</Text>
      <View style={styles.content}>
        {items.map((item, index) => renderItem(item, index))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20, // Same as photo corners
    marginHorizontal: 20,
    marginBottom: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 2,
  },
  cardTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#2C2C2C',
    marginBottom: 18,
    letterSpacing: -0.3,
  },
  content: {
    gap: 12,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F5F5F5',
  },
  infoIconContainer: {
    width: 32,
    alignItems: 'center',
    marginTop: 3,
  },
  infoTextContainer: {
    flex: 1,
    paddingLeft: 4,
  },
  infoLabel: {
    fontSize: 12,
    color: '#999',
    marginBottom: 4,
    fontWeight: '500',
  },
  infoValue: {
    fontSize: 16,
    color: '#2C2C2C',
    fontWeight: '500',
    lineHeight: 22,
  },
  section: {
    paddingVertical: 8,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 14,
  },
  sectionLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
  },
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  tag: {
    backgroundColor: '#F8F9FA',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20, // Consistent rounded corners
    borderWidth: 1,
    borderColor: '#E8EAED',
  },
  tagText: {
    color: '#2C2C2C',
    fontSize: 14,
    fontWeight: '500',
  },
  // Old small grid styles (not used)
  photosGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 8,
  },
  photoContainer: {
    width: (width - 80) / 2,
    height: (width - 80) / 2,
    borderRadius: 20, // Same as cards
    overflow: 'hidden',
    backgroundColor: '#F0F0F0',
  },
  photo: {
    width: '100%',
    height: '100%',
  },
  // Full-size vertical photo gallery
  photosVertical: {
    gap: 16,
    marginTop: 0,
  },
  fullPhotoContainer: {
    width: width - 40, // Full width with margins
    height: (width - 40) * 1.25, // Portrait aspect ratio
    borderRadius: 20, // Same as top photo and cards
    overflow: 'hidden',
    backgroundColor: '#F0F0F0',
    marginBottom: 12,
    alignSelf: 'center',
  },
  fullPhoto: {
    width: '100%',
    height: '100%',
  },
});
