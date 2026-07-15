package config

import (
	"fmt"
	"os"
	"strconv"
)

type Config struct {
	Port          string
	Environment   string
	EnableCORS    bool
	AllowedOrigin string

	DBHost     string
	DBPort     string
	DBUser     string
	DBPassword string
	DBName     string
	DBSSLMode  string
}

func Load() *Config {
	enableCORS, _ := strconv.ParseBool(os.Getenv("ENABLE_CORS"))

	return &Config{
		Port:          getEnv("PORT", "4000"),
		Environment:   getEnv("APP_ENV", "development"),
		EnableCORS:    enableCORS,
		AllowedOrigin: getEnv("ALLOWED_ORIGIN", "https://example.com"),

		DBHost:     getEnv("DB_HOST", "localhost"),
		DBPort:     getEnv("DB_PORT", "5432"),
		DBUser:     getEnv("DB_USER", "postgres"),
		DBPassword: getEnv("DB_PASSWORD", "postgres"),
		DBName:     getEnv("DB_NAME", "article"),
		DBSSLMode:  getEnv("DB_SSLMODE", "disable"),
	}
}

func (c *Config) DSN() string {
	return fmt.Sprintf(
		"host=%s port=%s user=%s password=%s dbname=%s sslmode=%s",
		c.DBHost, c.DBPort, c.DBUser, c.DBPassword, c.DBName, c.DBSSLMode,
	)
}

func getEnv(key, defaultValue string) string {
	if value := os.Getenv(key); value != "" {
		return value
	}
	return defaultValue
}
