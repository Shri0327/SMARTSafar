package com.smartsafar.auth.repository;

import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import com.smartsafar.auth.entity.Tc;

public interface TcRepository extends JpaRepository<Tc, Integer> {

    Optional<Tc> findByEmployeeCode(String employeeCode);

    boolean existsByEmployeeCode(String employeeCode);
}
