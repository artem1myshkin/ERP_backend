-- MySQL dump 10.13  Distrib 8.0.19, for Win64 (x86_64)
--
-- Host: 10.66.66.2    Database: mainDb
-- ------------------------------------------------------
-- Server version	5.7.44

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Table structure for table `sto`
--

DROP TABLE IF EXISTS `sto`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `sto` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `name` varchar(100) COLLATE utf8mb4_bin NOT NULL,
  `INN` varchar(20) COLLATE utf8mb4_bin DEFAULT NULL,
  `OGRNIP` varchar(20) COLLATE utf8mb4_bin DEFAULT NULL,
  `post_index` varchar(10) COLLATE utf8mb4_bin DEFAULT NULL,
  `address` varchar(150) COLLATE utf8mb4_bin DEFAULT NULL,
  `website` varchar(20) COLLATE utf8mb4_bin DEFAULT NULL,
  `contacts` varchar(20) COLLATE utf8mb4_bin DEFAULT NULL,
  `sub_date` date DEFAULT NULL,
  `db_name` varchar(30) COLLATE utf8mb4_bin NOT NULL,
  `hour_price` decimal(10,3) NOT NULL,
  `paint_k` float NOT NULL,
  `repair_k` float NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `sto`
--

LOCK TABLES `sto` WRITE;
/*!40000 ALTER TABLE `sto` DISABLE KEYS */;
INSERT INTO `sto` VALUES (1,'АвтоМастер','7701234567','319774600000123','101000','Москва, ул. Ленина, д. 10','avtomaster.ru','+7 495 123-45-67','2024-01-15','auto_service_db',0.000,0,0),(2,'СТО Профи','7809876543','320784700000456','190000','Санкт-Петербург, пр. Невский, д. 25','stoprofi.spb','+7 812 987-65-43','2023-12-01','auto_service_db',0.000,0,0),(8,'test2','','','','','','','2024-01-15','test2',10.000,1,1);
/*!40000 ALTER TABLE `sto` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `users`
--

DROP TABLE IF EXISTS `users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `users` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `login` varchar(30) CHARACTER SET latin1 NOT NULL,
  `password` varchar(256) CHARACTER SET latin1 NOT NULL,
  `role` int(11) DEFAULT NULL,
  `name` varchar(50) COLLATE utf8mb4_bin DEFAULT NULL,
  `sto_id` int(11) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `sto_id` (`sto_id`),
  CONSTRAINT `users_ibfk_1` FOREIGN KEY (`sto_id`) REFERENCES `sto` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=16 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `users`
--

LOCK TABLES `users` WRITE;
/*!40000 ALTER TABLE `users` DISABLE KEYS */;
INSERT INTO `users` VALUES (14,'test1','$2a$07$IFesmaHznVkTb90O9Wqk4eyld9u.SS7U3jfHTi4Q2/aUdscmkZFlG',0,'Иван Иванович',1),(15,'test2','$2a$07$WxyFRis93QurVEiryDbJk.k6vl.vnyV7XabcfBFNUCA5/sH53AqaO',0,'Иван Иваныч',8);
/*!40000 ALTER TABLE `users` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping routines for database 'mainDb'
--
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2025-08-06 22:01:00
