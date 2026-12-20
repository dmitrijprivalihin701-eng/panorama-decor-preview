CREATE TABLE offers (
  item_key VARCHAR(300) COLLATE utf8mb4_bin NOT NULL,
  variant VARCHAR(450) COLLATE utf8mb4_bin NOT NULL,
  sku VARCHAR(160) NOT NULL,
  basis ENUM('piece','sheet-rr','sqm','manual') NOT NULL,
  unit_kop BIGINT UNSIGNED,
  minimum_area DECIMAL(9,3),
  confirmed BOOLEAN NOT NULL DEFAULT 0,
  stock INT UNSIGNED,
  stock_updated BIGINT UNSIGNED,
  valid_until BIGINT UNSIGNED,
  oversized BOOLEAN NOT NULL DEFAULT 1,
  PRIMARY KEY(item_key,variant)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
CREATE TABLE applications (
  request_id CHAR(36) NOT NULL PRIMARY KEY,
  payload JSON NOT NULL,
  estimate JSON NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
