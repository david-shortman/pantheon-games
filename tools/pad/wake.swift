// A Switch 2 Pro Controller on USB sends no input until asked. This waits for one, asks, and keeps watching for replugs.
// Only input commands are sent: nothing here touches its Bluetooth pairing with a console. Exits when the dev server does.
import Foundation
import IOUSBHost
setvbuf(stdout,nil,_IONBF,0)
let F=[UInt8](repeating:0xff,count:6)
let commands:[[UInt8]]=[
 [0x03,0x91,0x00,0x0d,0x00,0x08,0,0,0x01,0x00]+F,        // start input over USB
 [0x0c,0x91,0x00,0x02,0x00,0x04,0,0,0x27,0,0,0],          // choose features
 [0x0c,0x91,0x00,0x04,0x00,0x04,0,0,0x27,0,0,0],          // turn them on
 [0x03,0x91,0x00,0x0a,0x00,0x04,0,0,0x09,0,0,0],          // plain gamepad report
 [0x09,0x91,0x00,0x07,0x00,0x08,0,0,0x01,0,0,0,0,0,0,0]]  // player 1 light
func wake(_ svc:io_service_t)throws{
 let i=try IOUSBHostInterface(__ioService:svc,options:[],queue:nil,interestHandler:nil);defer{i.destroy()}
 var out=0,inn=0,cur:UnsafePointer<IOUSBDescriptorHeader>?=nil
 while let e=IOUSBGetNextEndpointDescriptor(i.configurationDescriptor,i.interfaceDescriptor,cur){let a=Int(e.pointee.bEndpointAddress);if a&0x80 != 0{inn=a}else{out=a};cur=UnsafeRawPointer(e).assumingMemoryBound(to:IOUSBDescriptorHeader.self)}
 let o=try i.copyPipe(withAddress:out),n=try i.copyPipe(withAddress:inn)
 for c in commands{var t=0;try o.__sendIORequest(with:NSMutableData(data:Data(c)),bytesTransferred:&t,completionTimeout:1);try? n.__sendIORequest(with:NSMutableData(length:64)!,bytesTransferred:&t,completionTimeout:0.3)}
}
var done=Set<UInt64>(),tries=[UInt64:Int]()
while getppid() != 1{
 let m=IOServiceMatching("IOUSBHostInterface") as NSMutableDictionary;m["idVendor"]=0x57e;m["idProduct"]=0x2069;m["bInterfaceNumber"]=1;m["bConfigurationValue"]=1
 var it:io_iterator_t=0;IOServiceGetMatchingServices(kIOMainPortDefault,m,&it);var s=IOIteratorNext(it)
 while s != 0{var id:UInt64=0;IORegistryEntryGetRegistryEntryID(s,&id)
  if !done.contains(id){do{try wake(s);done.insert(id);print("Switch 2 Pro Controller is ready")}catch{tries[id,default:0]+=1;if tries[id]!>4{done.insert(id);print("Could not wake the controller: \(error.localizedDescription)")}}}
  IOObjectRelease(s);s=IOIteratorNext(it)}
 IOObjectRelease(it);Thread.sleep(forTimeInterval:1.5)
}
