package com.smartsafar.auth.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import com.smartsafar.auth.entity.User;

public interface UserRepository extends JpaRepository<User, String> {
}
