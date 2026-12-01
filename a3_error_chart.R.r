library(ggplot2)
library(boot)

dataset <- read.csv(file = "C:\\Users\\allys\\Documents\\A3_values(Tidy).csv")

ggplot(dataset, aes(x = log2, y=Allignment)) +
  stat_summary(fun = mean, geom = "point", size = 5, colour = "#3a86d4") +
  stat_summary(fun.data = mean_cl_boot, geom = "errorbar", width = 0.2) +
  labs(x = "Log2 Error", y = "Alignment") +
  theme(panel.background = element_rect(fill = 'white'))

