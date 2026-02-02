import React from 'react';
import {
    Image,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from 'react-native';

export function BlockCard({ clientName = "John Doe", imageUrl = 'null' }) {
    return (
        <TouchableOpacity style={styles.card} activeOpacity={0.7}>
            {/* Image Container */}
            <View style={styles.imagePlaceholder}>
                {imageUrl ? (
                    <Image source={{ uri: imageUrl }} style={styles.image} />
                ) : (
                    <Text style={styles.placeholderText}>Image Placeholder</Text>
                )}
            </View>

            {/* Content Container */}
            <View style={styles.infoContainer}>
                <Text style={styles.label}>Client Name:</Text>
                <Text style={styles.nameText}>{clientName}</Text>
            </View>
        </TouchableOpacity>
    );
}

const styles = StyleSheet.create({
    card: {
        backgroundColor: '#fff',
        borderRadius: 12,
        marginVertical: 10,
        marginHorizontal: 16,
        overflow: 'hidden',
        // Shadow for iOS
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        // Elevation for Android
        elevation: 3,
        borderWidth: 1,
        borderColor: '#efefef',
    },
    imagePlaceholder: {
        width: '100%',
        height: 150,
        backgroundColor: '#e1e1e1',
        justifyContent: 'center',
        alignItems: 'center',
    },
    image: {
        width: '100%',
        height: '100%',
    },
    placeholderText: {
        color: '#888',
        fontSize: 12,
    },
    infoContainer: {
        padding: 15,
    },
    label: {
        fontSize: 12,
        color: '#666',
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    },
    nameText: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#333',
        marginTop: 4,
    },
});