package projetpfe.ont.dto;

import lombok.Data;
import java.util.List;
import java.util.Map;

@Data
public class DashboardStatsDTO {
    private long totalUsers;
    private long totalClients;
    private long totalAdmins;
    private long totalTechniciens;
    private long totalLabos;
    private long activeUsers;
    private long inactiveUsers;

    private long totalReservations;
    private long pendingReservations;
    private long validatedReservations;
    private long refusedReservations;
    private long cancelledReservations;
    private double totalRevenue;

    private List<MonthlyStatsDTO> monthlyStats;

    @Data
    public static class MonthlyStatsDTO {
        private String month;
        private long count;
        private double revenue;
    }
}