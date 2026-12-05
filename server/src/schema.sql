CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  full_name VARCHAR(120) NOT NULL,
  email VARCHAR(160) NOT NULL UNIQUE,
  password_hash VARCHAR(100) NOT NULL,
  phone VARCHAR(40) DEFAULT '',
  city VARCHAR(120) DEFAULT '',
  passport VARCHAR(120) DEFAULT '',
  preference VARCHAR(255) DEFAULT '',
  smart_miles INT NOT NULL DEFAULT 0,
  role ENUM('user','admin') NOT NULL DEFAULT 'user',
  active TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS destinations (
  id VARCHAR(80) PRIMARY KEY,
  name VARCHAR(160) NOT NULL,
  scope VARCHAR(20) NOT NULL,
  zone VARCHAR(60),
  popular TINYINT(1) DEFAULT 0,
  data JSON NOT NULL
);

CREATE TABLE IF NOT EXISTS packages (
  id VARCHAR(80) PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  destination_id VARCHAR(80),
  scope VARCHAR(20) NOT NULL,
  zone VARCHAR(60),
  category VARCHAR(40),
  price INT NOT NULL,
  featured TINYINT(1) DEFAULT 0,
  trending TINYINT(1) DEFAULT 0,
  data JSON NOT NULL
);

CREATE TABLE IF NOT EXISTS site_content (
  k VARCHAR(60) PRIMARY KEY,
  data JSON NOT NULL
);

CREATE TABLE IF NOT EXISTS promo_codes (
  code VARCHAR(40) PRIMARY KEY,
  label VARCHAR(160) NOT NULL,
  type ENUM('percent','flat') NOT NULL,
  value INT NOT NULL,
  max_amount INT NOT NULL,
  active TINYINT(1) NOT NULL DEFAULT 1
);

CREATE TABLE IF NOT EXISTS wishlist (
  user_id INT NOT NULL,
  package_id VARCHAR(80) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (user_id, package_id),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS bookings (
  booking_id VARCHAR(30) PRIMARY KEY,
  user_id INT NOT NULL,
  pkg_id VARCHAR(80) NOT NULL,
  title VARCHAR(255) NOT NULL,
  destination VARCHAR(160),
  travel_date VARCHAR(30),
  duration VARCHAR(40),
  adults INT NOT NULL,
  children INT NOT NULL DEFAULT 0,
  tier VARCHAR(40),
  total_value INT NOT NULL DEFAULT 0,
  total_paid INT NOT NULL,
  status VARCHAR(60) NOT NULL,
  type ENUM('upcoming','history') NOT NULL DEFAULT 'upcoming',
  payment_method VARCHAR(80),
  booked_on VARCHAR(30),
  image VARCHAR(500),
  travellers JSON NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS custom_requests (
  request_id VARCHAR(30) PRIMARY KEY,
  user_id INT NOT NULL,
  destination VARCHAR(160),
  start_date VARCHAR(30),
  nights INT,
  adults INT,
  children INT,
  hotel_pref VARCHAR(255),
  transport_pref VARCHAR(255),
  activities JSON,
  notes TEXT,
  estimated_cost INT,
  status VARCHAR(40),
  advisor VARCHAR(120),
  submitted_on VARCHAR(30),
  contact_name VARCHAR(160),
  contact_phone VARCHAR(40),
  contact_email VARCHAR(160),
  depart_city VARCHAR(80),
  occasion VARCHAR(80),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS payments (
  txn_id VARCHAR(30) PRIMARY KEY,
  user_id INT NOT NULL,
  booking_id VARCHAR(30) NOT NULL,
  method VARCHAR(80),
  amount INT NOT NULL,
  status VARCHAR(20) NOT NULL,
  paid_on VARCHAR(30),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);
