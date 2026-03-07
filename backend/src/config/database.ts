import mongoose from 'mongoose';

export async function connectDB(): Promise<void> {
    const uri = process.env.MONGODB_URI;

    if (!uri) {
        throw new Error(
            'MONGODB_URI is not defined. Add it to your .env file.'
        );
    }

    try {
        // mongoose.connect returns a promise — await it
        await mongoose.connect(uri);
        console.log('✅ MongoDB connected');
    } catch (error) {
        console.error('❌ MongoDB connection failed:', error);
        // Exit process — app cannot function without the database
        process.exit(1);
    }

    // Log when connection drops (e.g. network issue)
    mongoose.connection.on('disconnected', () => {
        console.warn('⚠️  MongoDB disconnected');
    });

    mongoose.connection.on('error', (err) => {
        console.error('MongoDB error:', err);
    });
}