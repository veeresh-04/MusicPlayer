// src/services/audioService.ts

import { Audio, AVPlaybackStatus } from 'expo-av';
import { Song } from '../types';

class AudioService {
  private sound: Audio.Sound | null = null;
  private onPlaybackStatusUpdate: ((status: AVPlaybackStatus) => void) | null = null;

  async initialize() {
    try {
      await Audio.setAudioModeAsync({
        staysActiveInBackground: true,
        playsInSilentModeIOS: true,
        shouldDuckAndroid: true,
      });
    } catch (error) {
      console.error('Error initializing audio:', error);
    }
  }

  async loadAndPlay(song: Song, position: number = 0) {
    try {
      if (this.sound) {
        await this.sound.unloadAsync();
      }

      const audioUrl = song.downloadUrl.find(d => d.quality === '320kbps')?.link || 
                      song.downloadUrl.find(d => d.quality === '160kbps')?.link ||
                      song.downloadUrl[0]?.link;

      if (!audioUrl) {
        throw new Error('No audio URL available');
      }

      const { sound } = await Audio.Sound.createAsync(
        { uri: audioUrl },
        { shouldPlay: true, positionMillis: position * 1000 },
        this.onPlaybackStatusUpdate
      );

      this.sound = sound;
      await sound.playAsync();
      
      return sound;
    } catch (error) {
      console.error('Error loading audio:', error);
      throw error;
    }
  }

  async play() {
    if (this.sound) {
      await this.sound.playAsync();
    }
  }

  async pause() {
    if (this.sound) {
      await this.sound.pauseAsync();
    }
  }

  async seekTo(position: number) {
    if (this.sound) {
      await this.sound.setPositionAsync(position * 1000);
    }
  }

  async setPlaybackStatusUpdateCallback(callback: (status: AVPlaybackStatus) => void) {
    this.onPlaybackStatusUpdate = callback;
    if (this.sound) {
      this.sound.setOnPlaybackStatusUpdate(callback);
    }
  }

  async getStatus() {
    if (this.sound) {
      return await this.sound.getStatusAsync();
    }
    return null;
  }

  async unload() {
    if (this.sound) {
      await this.sound.unloadAsync();
      this.sound = null;
    }
  }
}

export const audioService = new AudioService();