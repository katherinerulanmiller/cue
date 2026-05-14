"use client";

import { useState, useRef } from "react";
import { toPng } from "html-to-image";

interface Track {
  title: string;
  artist: string;
  found: boolean;
  spotifyUrl?: string;
}

interface Result {
  occasion: string;
  title: string;
  vibeColor: string;
  tracks: Track[];
  totalCount: number;
}

const SPIRAL_PATH =
  "M832.3,167.7 L845.1,181.4 L857.3,195.7 L868.9,210.5 L879.9,225.7 L890.3,241.3 L900.0,257.3 L909.1,273.6 L917.5,290.3 L925.3,307.3 L932.3,324.6 L938.7,342.2 L944.3,359.9 L949.2,377.9 L953.4,396.0 L956.9,414.3 L959.6,432.7 L961.6,451.2 L962.8,469.7 L963.3,488.2 L963.1,506.8 L962.1,525.3 L960.3,543.7 L957.9,562.0 L954.7,580.2 L950.8,598.3 L946.2,616.1 L940.8,633.8 L934.8,651.2 L928.1,668.3 L920.7,685.2 L912.7,701.7 L904.0,717.9 L894.6,733.7 L884.7,749.1 L874.1,764.1 L863.0,778.6 L851.3,792.7 L839.1,806.3 L826.3,819.3 L813.0,831.9 L799.3,843.9 L785.1,855.3 L770.4,866.1 L755.4,876.4 L739.9,886.0 L724.2,895.0 L708.0,903.3 L691.6,911.0 L674.9,918.0 L657.9,924.3 L640.7,930.0 L623.3,934.9 L605.7,939.2 L588.0,942.7 L570.2,945.5 L552.2,947.7 L534.3,949.0 L516.3,949.7 L498.3,949.7 L480.3,948.9 L462.4,947.4 L444.6,945.2 L426.9,942.3 L409.3,938.7 L392.0,934.3 L374.8,929.3 L357.8,923.7 L341.1,917.3 L324.7,910.3 L308.6,902.7 L292.8,894.4 L277.3,885.5 L262.3,876.0 L247.6,865.9 L233.4,855.2 L219.6,844.0 L206.3,832.3 L193.5,820.0 L181.2,807.3 L169.4,794.0 L158.2,780.4 L147.5,766.3 L137.5,751.8 L128.0,736.9 L119.1,721.6 L110.8,706.1 L103.2,690.2 L96.3,674.0 L89.9,657.6 L84.3,641.0 L79.3,624.2 L75.0,607.2 L71.4,590.0 L68.5,572.7 L66.3,555.4 L64.8,538.0 L63.9,520.5 L63.8,503.0 L64.4,485.6 L65.6,468.2 L67.6,450.9 L70.3,433.7 L73.6,416.7 L77.6,399.8 L82.3,383.0 L87.6,366.5 L93.6,350.3 L100.2,334.3 L107.5,318.6 L115.4,303.2 L123.9,288.1 L132.9,273.4 L142.6,259.1 L152.8,245.2 L163.5,231.7 L174.8,218.7 L186.5,206.2 L198.8,194.1 L211.5,182.6 L224.6,171.6 L238.2,161.1 L252.1,151.2 L266.5,141.8 L281.2,133.1 L296.2,124.9 L311.5,117.4 L327.1,110.5 L342.9,104.2 L359.0,98.5 L375.3,93.5 L391.7,89.2 L408.3,85.5 L425.0,82.5 L441.8,80.2 L458.7,78.6 L475.6,77.6 L492.5,77.3 L509.4,77.7 L526.2,78.7 L543.0,80.5 L559.7,82.9 L576.3,85.9 L592.7,89.7 L609.0,94.0 L625.0,99.0 L640.8,104.7 L656.4,110.9 L671.7,117.8 L686.7,125.3 L701.3,133.4 L715.7,142.0 L729.6,151.2 L743.2,161.0 L756.3,171.2 L769.1,182.0 L781.3,193.3 L793.1,205.0 L804.4,217.2 L815.2,229.8 L825.5,242.9 L835.3,256.3 L844.4,270.1 L853.1,284.2 L861.1,298.7 L868.6,313.4 L875.4,328.5 L881.7,343.7 L887.3,359.3 L892.3,375.0 L896.6,390.8 L900.3,406.9 L903.4,423.0 L905.8,439.3 L907.6,455.6 L908.7,471.9 L909.1,488.3 L908.9,504.7 L908.1,521.0 L906.6,537.3 L904.4,553.5 L901.6,569.5 L898.2,585.5 L894.1,601.2 L889.4,616.8 L884.1,632.2 L878.2,647.3 L871.7,662.2 L864.6,676.8 L856.9,691.0 L848.7,705.0 L839.9,718.6 L830.6,731.8 L820.8,744.6 L810.5,757.0 L799.7,769.0 L788.5,780.5 L776.8,791.6 L764.7,802.2 L752.2,812.3 L739.3,821.8 L726.0,830.8 L712.4,839.3 L698.5,847.2 L684.3,854.6 L669.9,861.4 L655.1,867.6 L640.2,873.2 L625.0,878.1 L609.7,882.5 L594.3,886.2 L578.7,889.4 L563.0,891.9 L547.2,893.7 L531.4,895.0 L515.6,895.6 L499.8,895.5 L484.0,894.8 L468.2,893.5 L452.5,891.6 L437.0,889.1 L421.5,885.9 L406.2,882.1 L391.1,877.7 L376.2,872.7 L361.5,867.2 L347.1,861.0 L332.9,854.3 L319.1,847.0 L305.5,839.2 L292.3,830.9 L279.4,822.0 L266.9,812.7 L254.8,802.8 L243.1,792.5 L231.9,781.8 L221.1,770.6 L210.7,759.0 L200.9,747.0 L191.5,734.6 L182.6,721.9 L174.3,708.8 L166.5,695.5 L159.3,681.8 L152.6,667.9 L146.5,653.7 L140.9,639.3 L136.0,624.8 L131.6,610.0 L127.8,595.1 L124.7,580.1 L122.1,564.9 L120.1,549.7 L118.8,534.5 L118.1,519.2 L118.0,503.9 L118.4,488.6 L119.6,473.4 L121.3,458.2 L123.6,443.2 L126.5,428.2 L130.0,413.4 L134.1,398.8 L138.8,384.4 L144.0,370.1 L149.8,356.1 L156.1,342.4 L163.0,328.9 L170.4,315.7 L178.4,302.9 L186.8,290.4 L195.7,278.2 L205.1,266.4 L214.9,255.1 L225.2,244.1 L235.9,233.5 L247.0,223.4 L258.5,213.8 L270.3,204.7 L282.5,196.0 L295.0,187.8 L307.9,180.2 L321.0,173.0 L334.3,166.5 L348.0,160.4 L361.8,154.9 L375.8,150.0 L390.0,145.6 L404.4,141.9 L418.8,138.7 L433.4,136.0 L448.1,134.0 L462.8,132.6 L477.5,131.7 L492.3,131.5 L507.0,131.8 L521.7,132.7 L536.3,134.2 L550.9,136.3 L565.3,139.0 L579.6,142.2 L593.8,146.0 L607.8,150.4 L621.6,155.3 L635.1,160.7 L648.4,166.7 L661.5,173.2 L674.3,180.3 L686.7,187.8 L698.9,195.8 L710.7,204.3 L722.1,213.2 L733.2,222.6 L743.9,232.4 L754.1,242.6 L764.0,253.2 L773.4,264.2 L782.3,275.5 L790.8,287.2 L798.8,299.2 L806.3,311.5 L813.3,324.0 L819.8,336.9 L825.7,349.9 L831.1,363.2 L836.0,376.7 L840.3,390.3 L844.1,404.1 L847.4,418.0 L850.0,432.0 L852.1,446.1 L853.6,460.3 L854.6,474.5 L855.0,488.7 L854.8,502.9 L854.1,517.1 L852.8,531.2 L850.9,545.2 L848.5,559.2 L845.5,573.0 L841.9,586.7 L837.9,600.2 L833.3,613.5 L828.1,626.6 L822.5,639.5 L816.4,652.1 L809.7,664.5 L802.6,676.6 L795.0,688.3 L786.9,699.8 L778.5,710.9 L769.5,721.7 L760.2,732.0 L750.5,742.0 L740.3,751.6 L729.9,760.7 L719.0,769.4 L707.9,777.7 L696.4,785.5 L684.7,792.9 L672.6,799.7 L660.3,806.1 L647.8,811.9 L635.1,817.3 L622.2,822.1 L609.1,826.4 L595.9,830.2 L582.5,833.4 L569.0,836.1 L555.5,838.2 L541.9,839.8 L528.2,840.9 L514.5,841.4 L500.9,841.4 L487.2,840.8 L473.6,839.7 L460.1,838.0 L446.7,835.8 L433.4,833.1 L420.2,829.8 L407.2,826.0 L394.3,821.7 L381.6,816.9 L369.2,811.6 L357.0,805.8 L345.0,799.5 L333.4,792.8 L322.0,785.6 L310.9,778.0 L300.1,769.9 L289.7,761.4 L279.6,752.5 L270.0,743.3 L260.7,733.6 L251.8,723.7 L243.3,713.3 L235.2,702.7 L227.6,691.7 L220.5,680.5 L213.8,669.0 L207.5,657.3 L201.8,645.3 L196.5,633.1 L191.8,620.7 L187.5,608.2 L183.8,595.5 L180.5,582.7 L177.8,569.8 L175.6,556.8 L174.0,543.7 L172.8,530.6 L172.2,517.5 L172.1,504.4 L172.5,491.3 L173.5,478.2 L175.0,465.2 L177.0,452.3 L179.5,439.5 L182.5,426.8 L186.0,414.2 L190.0,401.8 L194.5,389.6 L199.5,377.6 L204.9,365.9 L210.8,354.3 L217.2,343.1 L224.0,332.0 L231.2,321.3 L238.8,310.9 L246.9,300.9 L255.3,291.1 L264.1,281.7 L273.3,272.7 L282.8,264.1 L292.6,255.8 L302.8,248.0 L313.2,240.6 L323.9,233.6 L334.9,227.1 L346.1,221.0 L357.5,215.4 L369.2,210.2 L381.0,205.6 L393.0,201.4 L405.1,197.7 L417.4,194.4 L429.7,191.7 L442.2,189.5 L454.7,187.8 L467.2,186.5 L479.8,185.8 L492.4,185.6 L505.0,185.9 L517.5,186.7 L530.0,188.0 L542.4,189.8 L554.7,192.1 L566.9,194.8 L579.0,198.1 L590.9,201.8 L602.6,206.0 L614.2,210.7 L625.5,215.8 L636.6,221.3 L647.5,227.3 L658.1,233.7 L668.4,240.6 L678.5,247.8 L688.2,255.4 L697.6,263.4 L706.7,271.7 L715.4,280.4 L723.8,289.5 L731.7,298.8 L739.3,308.5 L746.5,318.4 L753.3,328.6 L759.7,339.0 L765.6,349.7 L771.1,360.6 L776.1,371.7 L780.7,383.0 L784.9,394.4 L788.5,406.0 L791.7,417.7 L794.4,429.5 L796.7,441.4 L798.4,453.4 L799.7,465.4 L800.5,477.4 L800.8,489.5 L800.7,501.5 L800.0,513.5 L798.9,525.5 L797.3,537.4 L795.2,549.2 L792.7,560.9 L789.7,572.4 L786.2,583.9 L782.3,595.1 L778.0,606.2 L773.2,617.1 L768.0,627.8 L762.3,638.3 L756.3,648.5 L749.9,658.4 L743.1,668.1 L735.9,677.5 L728.3,686.5 L720.4,695.3 L712.2,703.7 L703.6,711.8 L694.8,719.5 L685.6,726.8 L676.2,733.8 L666.5,740.4 L656.6,746.6 L646.4,752.3 L636.0,757.7 L625.5,762.6 L614.7,767.1 L603.8,771.1 L592.8,774.7 L581.6,777.9 L570.4,780.6 L559.0,782.9 L547.6,784.7 L536.2,786.0 L524.7,786.9 L513.2,787.3 L501.7,787.2 L490.2,786.7 L478.7,785.8 L467.4,784.3 L456.1,782.5 L444.9,780.1 L433.8,777.4 L422.9,774.2 L412.1,770.5 L401.4,766.5 L391.0,762.0 L380.7,757.1 L370.7,751.9 L360.9,746.2 L351.4,740.1 L342.1,733.7 L333.1,726.9 L324.3,719.8 L315.9,712.3 L307.8,704.6 L300.0,696.5 L292.6,688.1 L285.5,679.4 L278.8,670.5 L272.4,661.3 L266.4,651.9 L260.8,642.2 L255.6,632.4 L250.8,622.4 L246.5,612.2 L242.5,601.8 L239.0,591.3 L235.9,580.7 L233.2,570.0 L230.9,559.2 L229.1,548.3 L227.7,537.4 L226.8,526.5 L226.3,515.5 L226.2,504.5 L226.6,493.6 L227.5,482.7 L228.7,471.8 L230.4,461.1 L232.5,450.4 L235.0,439.8 L238.0,429.3 L241.4,419.0 L245.1,408.8 L249.3,398.9 L253.9,389.1 L258.8,379.5 L264.1,370.1 L269.8,360.9 L275.8,352.0 L282.2,343.4 L288.9,335.0 L295.9,326.9 L303.3,319.1 L310.9,311.6 L318.8,304.5 L327.0,297.7 L335.5,291.2 L344.1,285.0 L353.1,279.3 L362.2,273.9 L371.5,268.8 L381.0,264.2 L390.7,259.9 L400.5,256.1 L410.4,252.6 L420.5,249.6 L430.7,246.9 L440.9,244.7 L451.3,242.9 L461.6,241.5 L472.0,240.5 L482.5,239.9 L492.9,239.8 L503.3,240.0 L513.7,240.7 L524.0,241.8 L534.3,243.3 L544.4,245.2 L554.5,247.5 L564.5,250.3 L574.3,253.4 L584.0,256.9 L593.5,260.7 L602.9,265.0 L612.1,269.6 L621.0,274.6 L629.8,279.9 L638.3,285.5 L646.5,291.5 L654.5,297.8 L662.3,304.4 L669.7,311.3 L676.9,318.5 L683.8,326.0 L690.3,333.7 L696.6,341.7 L702.5,349.8 L708.0,358.3 L713.2,366.9 L718.1,375.7 L722.6,384.7 L726.7,393.8 L730.4,403.1 L733.8,412.5 L736.8,422.0 L739.4,431.6 L741.6,441.4 L743.4,451.1 L744.8,461.0 L745.9,470.8 L746.5,480.7 L746.7,490.6 L746.5,500.5 L746.0,510.3 L745.0,520.1 L743.7,529.8 L742.0,539.5 L739.9,549.1 L737.4,558.6 L734.5,567.9 L731.3,577.1 L727.7,586.2 L723.7,595.1 L719.4,603.8 L714.8,612.3 L709.8,620.7 L704.6,628.8 L699.0,636.7 L693.1,644.3 L686.9,651.7 L680.4,658.8 L673.6,665.7 L666.6,672.2 L659.4,678.5 L651.9,684.5 L644.2,690.1 L636.3,695.4 L628.2,700.4 L619.9,705.1 L611.4,709.4 L602.8,713.4 L594.1,717.0 L585.2,720.3 L576.2,723.2 L567.1,725.7 L557.9,727.9 L548.7,729.7 L539.4,731.1 L530.1,732.2 L520.8,732.9 L511.4,733.2 L502.1,733.1 L492.8,732.6 L483.5,731.8 L474.3,730.6 L465.1,729.1 L456.1,727.2 L447.1,724.9 L438.2,722.3 L429.5,719.3 L420.9,716.0 L412.5,712.3 L404.2,708.3 L396.1,704.0 L388.2,699.4 L380.5,694.5 L373.0,689.3 L365.7,683.7 L358.7,678.0 L351.9,671.9 L345.4,665.6 L339.1,659.0 L333.2,652.2 L327.5,645.2 L322.1,638.0 L317.0,630.6 L312.2,623.0 L307.7,615.2 L303.6,607.2 L299.8,599.1 L296.3,590.9 L293.1,582.6 L290.3,574.1 L287.8,565.6 L285.7,556.9 L283.9,548.3 L282.5,539.5 L281.5,530.7 L280.8,521.9 L280.4,513.1 L280.4,504.3 L280.7,495.6 L281.4,486.8 L282.5,478.1 L283.9,469.5 L285.6,460.9 L287.7,452.5 L290.1,444.1 L292.8,435.8 L295.9,427.7 L299.2,419.8 L302.9,411.9 L306.9,404.3 L311.2,396.8 L315.8,389.5 L320.6,382.4 L325.8,375.5 L331.1,368.9 L336.8,362.5 L342.7,356.3 L348.8,350.3 L355.1,344.7 L361.7,339.3 L368.4,334.1 L375.4,329.3 L382.5,324.7 L389.8,320.4 L397.2,316.5 L404.8,312.8 L412.5,309.5 L420.3,306.5 L428.2,303.7 L436.3,301.4 L444.3,299.3 L452.5,297.6 L460.7,296.2 L468.9,295.1 L477.2,294.4 L485.4,294.0 L493.7,293.9 L501.9,294.2 L510.2,294.7 L518.3,295.7 L526.4,296.9 L534.5,298.5 L542.4,300.3 L550.3,302.5 L558.1,305.0 L565.7,307.8 L573.2,310.9 L580.6,314.3 L587.8,318.0 L594.8,322.0 L601.7,326.2 L608.4,330.7 L614.9,335.4 L621.2,340.4 L627.2,345.7 L633.1,351.2 L638.7,356.8 L644.0,362.7 L649.1,368.8 L654.0,375.1 L658.6,381.6 L662.9,388.2 L667.0,395.0 L670.7,401.9 L674.2,409.0 L677.4,416.2 L680.3,423.5 L682.9,430.9 L685.2,438.4 L687.2,445.9 L688.8,453.5 L690.2,461.2 L691.3,468.9 L692.0,476.6 L692.5,484.3 L692.6,492.0 L692.4,499.7 L691.9,507.4 L691.1,515.1 L690.0,522.7 L688.6,530.2 L686.9,537.6 L684.9,545.0 L682.7,552.3 L680.1,559.4 L677.3,566.5 L674.1,573.4 L670.8,580.1 L667.1,586.7 L663.2,593.2 L659.1,599.4 L654.7,605.5 L650.1,611.4 L645.2,617.1 L640.1,622.6 L634.9,627.9 L629.4,632.9 L623.8,637.7 L617.9,642.3 L612.0,646.6 L605.8,650.7 L599.5,654.5 L593.1,658.1 L586.5,661.4 L579.8,664.4 L573.1,667.1 L566.2,669.6 L559.2,671.8 L552.2,673.7 L545.2,675.3 L538.0,676.6 L530.9,677.7 L523.7,678.4 L516.5,678.9 L509.3,679.1 L502.2,678.9 L495.0,678.5 L487.9,677.9 L480.8,676.9 L473.8,675.6 L466.9,674.1 L460.0,672.3 L453.3,670.2 L446.6,667.9 L440.1,665.3 L433.6,662.5 L427.3,659.4 L421.2,656.0 L415.1,652.5 L409.3,648.6 L403.6,644.6 L398.1,640.4 L392.8,635.9 L387.7,631.2 L382.7,626.4 L378.0,621.4 L373.5,616.2 L369.2,610.8 L365.2,605.3 L361.4,599.6 L357.8,593.8 L354.5,587.8 L351.4,581.8 L348.5,575.6 L345.9,569.3 L343.6,563.0 L341.5,556.6 L339.7,550.1 L338.2,543.6 L336.9,537.0 L335.9,530.4 L335.2,523.7 L334.7,517.1 L334.5,510.4 L334.5,503.8 L334.9,497.2 L335.4,490.6 L336.3,484.1 L337.4,477.6 L338.8,471.1 L340.4,464.8 L342.3,458.5 L344.4,452.4 L346.7,446.3 L349.3,440.3 L352.1,434.5 L355.2,428.8 L358.5,423.2 L361.9,417.8 L365.6,412.5 L369.5,407.4 L373.6,402.5 L377.9,397.7 L382.3,393.2 L386.9,388.8 L391.7,384.6 L396.6,380.6 L401.7,376.9 L406.9,373.3 L412.2,370.0 L417.7,366.8 L423.2,364.0 L428.9,361.3 L434.6,358.9 L440.5,356.7 L446.4,354.8 L452.3,353.1 L458.3,351.6 L464.4,350.4 L470.5,349.4 L476.6,348.7 L482.7,348.2 L488.8,348.0 L494.9,348.0 L501.0,348.3 L507.0,348.8 L513.0,349.5 L519.0,350.5 L524.9,351.7 L530.7,353.2 L536.5,354.9 L542.2,356.8 L547.7,358.9 L553.2,361.2 L558.6,363.8 L563.8,366.6 L569.0,369.5 L574.0,372.7 L578.8,376.0 L583.5,379.6 L588.0,383.3 L592.4,387.2 L596.6,391.2 L600.7,395.4";

const INK = "#2D2520";

function getSpiralText(tracks: Track[]): string {
  if (tracks.length === 0) return "";
  const names = tracks.map((t) => t.title.toLowerCase()).join(" · ");
  return (names + " · ").repeat(5);
}

export default function Home() {
  const [occasion, setOccasion] = useState("");
  const [result, setResult] = useState<Result | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [showShareCard, setShowShareCard] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);

  const saveAsImage = async () => {
    if (!result) return;
    setSaving(true);
    setShowShareCard(true);
    // Wait for the share card to mount + fonts to load
    await new Promise((r) => setTimeout(r, 100));
    if (document.fonts && document.fonts.ready) {
      await document.fonts.ready;
    }
    try {
      if (!cardRef.current) throw new Error("Card not mounted");
      const dataUrl = await toPng(cardRef.current, {
        backgroundColor: "#FBF8F1",
        pixelRatio: 2,
        cacheBust: true,
      });
      const link = document.createElement("a");
      link.download = `${result.title.replace(/\s+/g, "-").toLowerCase()}.png`;
      link.href = dataUrl;
      link.click();
    } catch (err) {
      console.error("[save] FAILED:", err);
    } finally {
      setShowShareCard(false);
      setSaving(false);
    }
  };

  const generate = async () => {
    if (!occasion.trim()) return;
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ occasion }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Something went wrong");
        return;
      }
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Network error");
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      generate();
    }
  };

  return (
    <>
      <div
        aria-hidden="true"
        className="fixed inset-0 grain opacity-40 mix-blend-multiply pointer-events-none z-50"
      />

      <header className="px-5 md:px-10 py-4 flex items-center justify-between border-b border-border/60">
        <span className="text-[11px] uppercase tracking-[0.25em] font-semibold text-ink">
          record
        </span>
        <span className="text-[11px] uppercase tracking-[0.25em] text-mute text-right">
          the perfect tracks for the moment
        </span>
      </header>

      {!loading && !result && (
        <main className="max-w-4xl mx-auto px-6 md:px-12 py-20 md:py-28">
          <section className="text-center">
            <label className="block">
              <span className="block text-[11px] uppercase tracking-[0.3em] text-mute mb-6 font-semibold">
                the occasion
              </span>
              <div className="relative">
                <textarea
                  value={occasion}
                  onChange={(e) => setOccasion(e.target.value)}
                  onKeyDown={handleKeyDown}
                  rows={2}
                  autoFocus
                  className="peer w-full bg-transparent focus:outline-none resize-none text-2xl md:text-3xl py-4 placeholder:text-mute/60 leading-snug text-center"
                  placeholder="a long sunday brunch with friends…"
                />
                <div className="absolute bottom-0 left-0 right-0 h-[3px] bg-ink/40 rounded-full peer-focus:bg-fire transition-colors" />
              </div>
            </label>
            <div className="mt-14 flex justify-center">
              <button
                onClick={generate}
                disabled={!occasion.trim()}
                className="text-[11px] uppercase tracking-[0.3em] italic font-semibold text-ink hover:text-fire transition-colors disabled:opacity-30 disabled:cursor-not-allowed disabled:hover:text-ink"
              >
                spin
              </button>
            </div>
          </section>

          {error && (
            <div className="mt-8 p-4 border border-fire/30 bg-fire/5 rounded text-fire text-sm">
              <span className="font-medium">Error:</span> {error}
            </div>
          )}
        </main>
      )}

      {loading && (
        <main className="min-h-[calc(100vh-60px)] flex items-center justify-center">
          <svg
            viewBox="0 0 200 200"
            className="w-32 h-32 md:w-36 md:h-36 vinyl-spin-fast"
            aria-hidden="true"
          >
            <defs>
              <path
                id="loadingCircle"
                fill="none"
                d="M 100,100 m -38,0 a 38,38 0 1,1 76,0 a 38,38 0 1,1 -76,0"
              />
            </defs>
            <text
              fontFamily="system-ui, -apple-system, sans-serif"
              fontSize="22"
              fontWeight="500"
              fill={INK}
              opacity="0.85"
            >
              <textPath href="#loadingCircle" startOffset="0%">
                spinning your record
              </textPath>
            </text>
            <text
              fontFamily="system-ui, -apple-system, sans-serif"
              fontSize="30"
              fontWeight="400"
              fill={INK}
              opacity="0.85"
            >
              <textPath href="#loadingCircle" startOffset="90%">
                |
              </textPath>
            </text>
          </svg>
        </main>
      )}

      {result && (
        <main className="max-w-7xl mx-auto px-6 md:px-10 py-10 md:py-14">
          <div className="flex items-center justify-between mb-10">
            <button
              onClick={() => setResult(null)}
              className="text-[11px] uppercase tracking-[0.25em] text-mute hover:text-fire transition-colors font-semibold"
            >
              ← new record
            </button>
            <button
              onClick={saveAsImage}
              disabled={saving}
              className="text-[11px] uppercase tracking-[0.25em] text-mute hover:text-fire transition-colors font-semibold disabled:opacity-50"
            >
              {saving ? "saving…" : "save as image ↓"}
            </button>
          </div>

          <div className="text-center mb-12">
            <h2 className="text-5xl md:text-7xl font-bold leading-none lowercase -tracking-[0.02em] inline-flex items-end justify-center gap-2">
              <span>{result.title}</span>
              <span
                aria-hidden="true"
                className="inline-block rounded-full mb-2 md:mb-3"
                style={{
                  width: "0.32em",
                  height: "0.32em",
                  backgroundColor: result.vibeColor,
                }}
              />
            </h2>
            <p className="mt-5 text-[10px] uppercase tracking-[0.3em] text-mute font-semibold">
              {result.occasion} · {result.totalCount} tracks
            </p>
          </div>

          <section className="grid md:grid-cols-[1.35fr_1fr] gap-10 md:gap-16 items-start">
            <div className="md:sticky md:top-6 md:self-start">
              <svg
                viewBox="0 0 1000 1000"
                className="w-full block"
                aria-hidden="true"
              >
                <defs>
                  <path id="spiral" fill="none" d={SPIRAL_PATH} />
                </defs>

                <text
                  fontFamily="var(--font-bricolage), system-ui, sans-serif"
                  fontSize="26"
                  fontWeight="500"
                  fill={INK}
                  letterSpacing="0.4"
                >
                  <textPath href="#spiral" startOffset="0%">
                    <animate
                      attributeName="startOffset"
                      from="0%"
                      to="-50%"
                      dur="45s"
                      repeatCount="indefinite"
                    />
                    {getSpiralText(result.tracks)}
                  </textPath>
                </text>

                <circle cx="500" cy="500" r="130" fill="#FBF8F1" />
                <circle
                  cx="500"
                  cy="500"
                  r="130"
                  fill={result.vibeColor}
                  fillOpacity="0.55"
                />
                <circle
                  cx="500"
                  cy="500"
                  r="130"
                  fill="none"
                  stroke={INK}
                  strokeWidth="1.2"
                  strokeOpacity="0.4"
                />
                <circle
                  cx="500"
                  cy="500"
                  r="60"
                  fill="none"
                  stroke={INK}
                  strokeWidth="1.2"
                  strokeOpacity="0.3"
                />
                <circle cx="500" cy="500" r="6" fill={INK} />

                <g>
                  <line
                    x1="920"
                    y1="55"
                    x2="835"
                    y2="170"
                    stroke={INK}
                    strokeWidth="3"
                    strokeLinecap="round"
                  />
                  <circle
                    cx="920"
                    cy="55"
                    r="22"
                    fill="none"
                    stroke={INK}
                    strokeWidth="3"
                  />
                  <circle cx="920" cy="55" r="5" fill={INK} />
                  <rect
                    x="812"
                    y="160"
                    width="48"
                    height="20"
                    rx="2"
                    fill={INK}
                    transform="rotate(-53 836 170)"
                  />
                </g>
              </svg>
            </div>

            <div>
              <div className="flex items-baseline justify-between mb-4 text-[10px] uppercase tracking-[0.3em] text-mute font-semibold">
                <span>tracklist</span>
                <span>{result.totalCount}</span>
              </div>
              <div className="border-t border-border">
                {result.tracks.map((t, i) => (
                  <article
                    key={i}
                    className="grid grid-cols-[28px_1fr_auto_18px] gap-3 md:gap-5 items-center py-3.5 border-b border-border/60"
                  >
                    <div className="text-sm tabular-nums text-mute">
                      {String(i + 1).padStart(2, "0")}
                    </div>
                    <div className="text-sm truncate lowercase text-ink">
                      {t.title.toLowerCase()}
                    </div>
                    <div className="text-sm text-mute hidden sm:block truncate max-w-[200px] lowercase">
                      {t.artist.toLowerCase()}
                    </div>
                    <a
                      href={t.spotifyUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="justify-self-end text-mute hover:text-fire transition-colors"
                      aria-label="open in Spotify"
                    >
                      <svg
                        className="w-3.5 h-3.5"
                        viewBox="0 0 16 16"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.5"
                      >
                        <path d="M5 11L11 5M11 5H6M11 5V10" />
                      </svg>
                    </a>
                  </article>
                ))}
              </div>
            </div>
          </section>

          {/* Share card — only mounted during save, briefly visible */}
          {showShareCard && (
          <div
            style={{
              position: "fixed",
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              backgroundColor: "rgba(0,0,0,0.4)",
              zIndex: 100,
              display: "flex",
              alignItems: "flex-start",
              justifyContent: "center",
              overflow: "auto",
              padding: "20px",
            }}
          >
          <div
            ref={cardRef}
            aria-hidden="true"
            className="bg-paper px-20 py-20"
            style={{
              width: "1080px",
              flexShrink: 0,
            }}
          >
            <div className="flex items-center justify-between text-[13px] uppercase tracking-[0.25em] mb-16">
              <span className="font-bold text-ink">record</span>
              <span className="text-mute">{result.occasion}</span>
            </div>

            <div className="text-center mb-14">
              <h2 className="text-[110px] font-bold leading-none lowercase -tracking-[0.02em] inline-flex items-end justify-center gap-4">
                <span>{result.title}</span>
                <span
                  className="inline-block rounded-full mb-5"
                  style={{
                    width: "0.28em",
                    height: "0.28em",
                    backgroundColor: result.vibeColor,
                  }}
                />
              </h2>
              <p className="mt-6 text-[13px] uppercase tracking-[0.3em] text-mute font-semibold">
                {result.totalCount} tracks
              </p>
            </div>

            <div className="mb-14 max-w-[760px] mx-auto">
              <svg viewBox="0 0 1000 1000" className="w-full block">
                <defs>
                  <path id="exportSpiral" fill="none" d={SPIRAL_PATH} />
                </defs>
                <text
                  fontFamily="var(--font-bricolage), system-ui, sans-serif"
                  fontSize="26"
                  fontWeight="500"
                  fill={INK}
                  letterSpacing="0.4"
                >
                  <textPath href="#exportSpiral" startOffset="0%">
                    {getSpiralText(result.tracks)}
                  </textPath>
                </text>
                <circle cx="500" cy="500" r="130" fill="#FBF8F1" />
                <circle
                  cx="500"
                  cy="500"
                  r="130"
                  fill={result.vibeColor}
                  fillOpacity="0.55"
                />
                <circle
                  cx="500"
                  cy="500"
                  r="130"
                  fill="none"
                  stroke={INK}
                  strokeWidth="1.2"
                  strokeOpacity="0.4"
                />
                <circle
                  cx="500"
                  cy="500"
                  r="60"
                  fill="none"
                  stroke={INK}
                  strokeWidth="1.2"
                  strokeOpacity="0.3"
                />
                <circle cx="500" cy="500" r="6" fill={INK} />
                <g>
                  <line
                    x1="920"
                    y1="55"
                    x2="835"
                    y2="170"
                    stroke={INK}
                    strokeWidth="3"
                    strokeLinecap="round"
                  />
                  <circle
                    cx="920"
                    cy="55"
                    r="22"
                    fill="none"
                    stroke={INK}
                    strokeWidth="3"
                  />
                  <circle cx="920" cy="55" r="5" fill={INK} />
                  <rect
                    x="812"
                    y="160"
                    width="48"
                    height="20"
                    rx="2"
                    fill={INK}
                    transform="rotate(-53 836 170)"
                  />
                </g>
              </svg>
            </div>

            <div>
              <div className="flex items-baseline justify-between mb-4 text-[13px] uppercase tracking-[0.3em] text-mute font-semibold">
                <span>tracklist</span>
                <span>{result.totalCount}</span>
              </div>
              <div className="border-t border-border">
                {result.tracks.map((t, i) => (
                  <article
                    key={i}
                    className="grid grid-cols-[40px_1fr_auto] gap-6 items-center py-4 border-b border-border/60"
                  >
                    <div className="text-base tabular-nums text-mute">
                      {String(i + 1).padStart(2, "0")}
                    </div>
                    <div className="text-base truncate lowercase text-ink">
                      {t.title.toLowerCase()}
                    </div>
                    <div className="text-base text-mute truncate max-w-[380px] lowercase">
                      {t.artist.toLowerCase()}
                    </div>
                  </article>
                ))}
              </div>
            </div>

            <div className="mt-16 text-center text-[11px] uppercase tracking-[0.3em] text-mute/70">
              record · cue your moment
            </div>
          </div>
          </div>
          )}
        </main>
      )}
    </>
  );
}
