/**
 * Cache Manager - In-memory caching for instant API responses
 * Reduces NASA API calls and provides instant data
 */

class CacheManager {
  constructor() {
    this.cache = {
      asteroids: null,
      feed: null,
      riskLevels: {},
    };
    this.timestamps = {
      asteroids: null,
      feed: null,
    };
    this.ttl = {
      asteroids: 5 * 60 * 1000, // 5 minutes
      feed: 5 * 60 * 1000,      // 5 minutes
    };
  }

  /**
   * Set cache with TTL
   */
  set(key, value, ttlMs = null) {
    this.cache[key] = value;
    this.timestamps[key] = Date.now();
    
    if (ttlMs) {
      this.ttl[key] = ttlMs;
    }
    
    console.log(`💾 Cached: ${key}`);
  }

  /**
   * Get cache if not expired
   */
  get(key) {
    if (!this.cache[key]) return null;

    const age = Date.now() - this.timestamps[key];
    const ttl = this.ttl[key] || 5 * 60 * 1000;

    if (age > ttl) {
      console.log(`⏰ Cache expired: ${key} (${Math.round(age / 1000)}s old)`);
      this.cache[key] = null;
      return null;
    }

    console.log(`⚡ Cache hit: ${key} (${Math.round(age / 1000)}s old)`);
    return this.cache[key];
  }

  /**
   * Invalidate specific cache
   */
  invalidate(key) {
    this.cache[key] = null;
    this.timestamps[key] = null;
    console.log(`🗑️  Invalidated: ${key}`);
  }

  /**
   * Clear all cache
   */
  clear() {
    this.cache = { asteroids: null, feed: null, riskLevels: {} };
    this.timestamps = { asteroids: null, feed: null };
    console.log('🧹 Cleared all cache');
  }

  /**
   * Get cache stats
   */
  getStats() {
    return {
      cached: {
        asteroids: !!this.cache.asteroids,
        feed: !!this.cache.feed,
      },
      ages: {
        asteroids: this.timestamps.asteroids ? Math.round((Date.now() - this.timestamps.asteroids) / 1000) + 's' : 'N/A',
        feed: this.timestamps.feed ? Math.round((Date.now() - this.timestamps.feed) / 1000) + 's' : 'N/A',
      },
      ttl: {
        asteroids: Math.round(this.ttl.asteroids / 1000) + 's',
        feed: Math.round(this.ttl.feed / 1000) + 's',
      },
    };
  }
}

module.exports = new CacheManager();
