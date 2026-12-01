options(repos = c(CRAN = "https://cran.rstudio.com"))

required_pkgs <- c("ggplot2", "dplyr", "readr")
missing_pkgs <- required_pkgs[!vapply(required_pkgs, requireNamespace, logical(1), quietly = TRUE)]

if (length(missing_pkgs) > 0) {
  install.packages(missing_pkgs, dependencies = TRUE)
}

library(ggplot2)
library(dplyr)
library(readr)

df <- read_csv("./csv/master.csv", show_col_types = FALSE) %>%
  filter(!is.na(Vis), !is.na(Error))

vis_order <- df %>%
  group_by(Vis) %>%
  summarise(mean_error = mean(Error), .groups = "drop") %>%
  arrange(desc(mean_error)) %>%
  pull(Vis)

df <- df %>%
  mutate(Vis = factor(Vis, levels = vis_order))

boot_mean_ci <- function(x, n_boot = 2000, conf = 0.95, seed = 42) {
  set.seed(seed)
  x <- x[!is.na(x)]
  n <- length(x)
  boot_means <- replicate(n_boot, mean(sample(x, size = n, replace = TRUE)))
  alpha <- (1 - conf) / 2
  data.frame(
    y = mean(x),
    ymin = quantile(boot_means, probs = alpha, names = FALSE),
    ymax = quantile(boot_means, probs = 1 - alpha, names = FALSE)
  )
}

p <- ggplot(df, aes(x = Error, y = Vis)) +
  stat_summary(
    fun = mean,
    geom = "segment",
    aes(x = 0, xend = after_stat(x), yend = Vis),
    color = "gray75",
    linewidth = 0.7
  ) +
  stat_summary(
    fun.data = boot_mean_ci,
    geom = "errorbar",
    orientation = "y",
    width = 0.2,
    linewidth = 0.9,
    color = "#1b4f72"
  ) +
  stat_summary(
    fun = mean,
    geom = "point",
    size = 3.2,
    color = "#1b4f72"
  ) +
  labs(
    title = "Visualization Performance Ranked by Mean log2Error",
    subtitle = "Ordered best (top) to worst (bottom) across all trials and participants",
    x = "Mean log2Error",
    y = NULL,
    caption = "Points show mean log2Error; bars show bootstrapped 95% CIs."
  ) +
  theme_minimal(base_size = 12) +
  theme(
    panel.grid.minor = element_blank(),
    panel.grid.major.y = element_blank(),
    plot.title.position = "plot"
  )

print(p)
ggsave("./img/master-results.png", plot = p, width = 7.5, height = 4.5, dpi = 300)


set.seed(42)
summary_tbl <- df %>%
  group_by(Vis) %>%
  summarise(
    trials = n(),
    participants = n_distinct(ParticipantID),
    mean_log2Error = mean(Error),
    ci_lower = quantile(replicate(2000, mean(sample(Error, replace = TRUE))), 0.025),
    ci_upper = quantile(replicate(2000, mean(sample(Error, replace = TRUE))), 0.975),
    .groups = "drop"
  ) %>%
  arrange(mean_log2Error)

print(summary_tbl)