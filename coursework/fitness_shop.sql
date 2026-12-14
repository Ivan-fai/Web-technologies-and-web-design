--
-- Table structure for table `cart`
--

CREATE TABLE `cart` (
  `cart_id` int NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL,
  `goods_id` int NOT NULL,
  `quantity` int NOT NULL DEFAULT '0',
  PRIMARY KEY (`cart_id`),
  UNIQUE KEY `unique_user_good` (`user_id`,`goods_id`),
  KEY `goods_id` (`goods_id`),
  CONSTRAINT `cart_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`user_id`) ON DELETE CASCADE,
  CONSTRAINT `cart_ibfk_2` FOREIGN KEY (`goods_id`) REFERENCES `goods` (`goodsid`) ON DELETE CASCADE
) 
--
-- Table structure for table `categories`
--
CREATE TABLE `categories` (
  `catid` int NOT NULL AUTO_INCREMENT,
  `catname` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  PRIMARY KEY (`catid`)
) 
--
-- Table structure for table `goods`
--
CREATE TABLE `goods` (
  `goodsid` int NOT NULL AUTO_INCREMENT,
  `namemodel` varchar(150) COLLATE utf8mb4_unicode_ci NOT NULL,
  `catid` int NOT NULL,
  `manufacturer` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `amount` int NOT NULL DEFAULT '0',
  `Image` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `price` decimal(10,2) NOT NULL DEFAULT '0.00',
  `description` text COLLATE utf8mb4_unicode_ci,
  PRIMARY KEY (`goodsid`),
  KEY `fk_goods_category` (`catid`),
  CONSTRAINT `fk_goods_category` FOREIGN KEY (`catid`) REFERENCES `categories` (`catid`) ON DELETE CASCADE
) 
--
-- Table structure for table `users`
--
CREATE TABLE `users` (
  `user_id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `surname` varchar(150) COLLATE utf8mb4_unicode_ci NOT NULL,
  `password` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `email` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `is_newsletter` tinyint(1) NOT NULL DEFAULT '0',
  `registration_time` datetime NOT NULL,
  `role` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'user',
  PRIMARY KEY (`user_id`),
  UNIQUE KEY `email` (`email`)
) 
